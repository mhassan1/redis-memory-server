import url from 'url';
import path from 'path';
import fs from 'fs';
import http from 'http';
import https from 'https';
import * as tar from 'tar';

import RedisBinaryDownloadUrl from './RedisBinaryDownloadUrl';
import { DownloadProgressT } from '../types';
import { RedisBinaryFlavor, DEFAULT_FLAVOR, LATEST_VERSION } from './RedisBinary';
import { HttpsProxyAgent } from 'https-proxy-agent';
import { exec, execFile } from 'child_process';
import { promisify } from 'util';
import './resolve-config';
import debug from 'debug';
import { tmpdir } from 'os';

const log = debug('RedisMS:RedisBinaryDownload');

export interface RedisBinaryDownloadOpts {
  flavor?: RedisBinaryFlavor;
  version?: string;
  downloadDir?: string;
  ignoreDownloadCache?: boolean;
}

interface HttpDownloadOptions {
  hostname: string;
  port: string;
  path: string;
  protocol: string;
  method: 'GET' | 'POST';
  rejectUnauthorized?: boolean;
  agent: HttpsProxyAgent<string> | undefined;
}

/**
 * Download and extract the "redis-server" binary
 */
export default class RedisBinaryDownload {
  dlProgress: DownloadProgressT;
  _downloadingUrl?: string;

  downloadDir: string;
  flavor: RedisBinaryFlavor;
  version: string;
  ignoreDownloadCache: boolean;

  constructor({ downloadDir, flavor, version, ignoreDownloadCache }: RedisBinaryDownloadOpts) {
    this.flavor = flavor ?? DEFAULT_FLAVOR;
    this.version = version ?? LATEST_VERSION;
    this.downloadDir = path.resolve(downloadDir || 'redis-download');
    this.ignoreDownloadCache = ignoreDownloadCache ?? false;
    this.dlProgress = {
      current: 0,
      length: 0,
      totalMb: 0,
      lastPrintedAt: 0,
    };
  }

  /**
   * Get the path of the already downloaded "redis-server" file
   * otherwise download it and then return the path
   */
  async getRedisServerPath(): Promise<string> {
    const binaryName = process.platform === 'win32' ? 'memurai.exe' : this.getFlavorBinaryName();
    const redisServerPath = path.resolve(this.downloadDir, this.getVersionDir(), binaryName);

    if (await this.locationExists(redisServerPath)) {
      if (!this.ignoreDownloadCache) {
        log('Redis binary found, skipping download and install');
        return redisServerPath;
      }
      log('Redis binary found, but ignoring due to "ignoreDownloadCache" being set');
    }

    const redisArchive = await this.startDownload();
    const extractDir = await this.extract(redisArchive);
    if (process.platform === 'win32') {
      await this.makeInstallWin32(extractDir);
    } else {
      await this.makeInstall(extractDir);
    }
    fs.unlinkSync(redisArchive);

    if (await this.locationExists(redisServerPath)) {
      return redisServerPath;
    }

    throw new Error(`Cannot find downloaded redis-server binary by path ${redisServerPath}`);
  }

  /**
   * Download the Redis Archive
   * @returns The Redis Archive location
   */
  async startDownload(): Promise<string> {
    const mbdUrl = new RedisBinaryDownloadUrl({
      flavor: this.flavor,
      version: this.version,
    });

    if (!fs.existsSync(this.downloadDir)) {
      fs.mkdirSync(this.downloadDir);
    }

    const downloadUrl = await mbdUrl.getDownloadUrl();

    return this.download(downloadUrl);
  }

  /**
   * Download file from downloadUrl
   * @param downloadUrl URL to download a File
   */
  async download(downloadUrl: string): Promise<string> {
    const proxy =
      process.env['yarn_https-proxy'] ||
      process.env.yarn_proxy ||
      process.env['npm_config_https-proxy'] ||
      process.env.npm_config_proxy ||
      process.env.https_proxy ||
      process.env.http_proxy ||
      process.env.HTTPS_PROXY ||
      process.env.HTTP_PROXY;

    const strictSsl = process.env.npm_config_strict_ssl === 'true';

    const urlObject = url.parse(downloadUrl);

    if (!urlObject.hostname || !urlObject.path) {
      throw new Error(`Provided incorrect download url: ${downloadUrl}`);
    }

    const downloadOptions: HttpDownloadOptions = {
      hostname: urlObject.hostname,
      port: urlObject.port || '443',
      path: urlObject.path,
      protocol: urlObject.protocol || 'https:',
      method: 'GET',
      rejectUnauthorized: strictSsl,
      agent: proxy ? new HttpsProxyAgent(proxy) : undefined,
    };

    const filename = (urlObject.pathname || '').split('/').pop();
    if (!filename) {
      throw new Error(`RedisBinaryDownload: missing filename for url ${downloadUrl}`);
    }

    const downloadLocationFilename = this.getDownloadLocationFilename(filename);
    const downloadLocation = path.resolve(this.downloadDir, downloadLocationFilename);
    const tempDownloadLocation = path.resolve(
      this.downloadDir,
      `${downloadLocationFilename}.downloading`
    );
    log(`Downloading${proxy ? ` via proxy ${proxy}` : ''}: "${downloadUrl}"`);

    if (await this.locationExists(downloadLocation)) {
      if (!this.ignoreDownloadCache) {
        log('Already downloaded archive found, skipping download');
        return downloadLocation;
      }
      log('Already downloaded archive found, but ignoring due to "ignoreDownloadCache" being set');
    }

    this._downloadingUrl = downloadUrl;

    const downloadedFile = await this.httpDownload(
      downloadOptions,
      downloadLocation,
      tempDownloadLocation
    );
    return downloadedFile;
  }

  /**
   * Extract given Archive
   * @param redisArchive Archive location
   * @returns extracted directory location
   */
  async extract(redisArchive: string): Promise<string> {
    const extractDir = path.resolve(this.downloadDir, this.getVersionDir(), 'extracted');
    log(`extract(): ${extractDir}`);

    if (!fs.existsSync(extractDir)) {
      fs.mkdirSync(extractDir, { recursive: true });
    }

    if (redisArchive.endsWith('.tar.gz')) {
      await this.extractTarGz(redisArchive, extractDir);
    } else if (redisArchive.endsWith('.msi')) {
      await this.extractMsi(redisArchive, extractDir);
    } else {
      throw new Error(
        `RedisBinaryDownload: unsupported archive ${redisArchive} (downloaded from ${
          this._downloadingUrl ?? 'unknown'
        }). Broken archive from Redis Provider?`
      );
    }

    return extractDir;
  }

  /**
   * Extract a .tar.gz archive
   * @param redisArchive Archive location
   * @param extractDir Directory to extract to
   */
  async extractTarGz(redisArchive: string, extractDir: string): Promise<void> {
    await tar.extract({
      file: redisArchive,
      cwd: extractDir,
      strip: 1,
    });
  }

  /**
   * Extract a .msi archive
   * @param redisArchive Archive location
   * @param extractDir Directory to extract to
   */
  async extractMsi(redisArchive: string, extractDir: string): Promise<void> {
    if (!extractDir.includes(' ')) {
      await promisify(execFile)('msiexec', [
        '/quiet',
        '/a',
        redisArchive,
        `TARGETDIR=${extractDir}`,
      ]);
    } else {
      const tmpExtractDir = tmpdir();
      await promisify(execFile)('msiexec', [
        '/quiet',
        '/a',
        redisArchive,
        `TARGETDIR=${tmpExtractDir}`,
      ]);
      await promisify(fs.rm)(path.resolve(extractDir, 'Memurai'), { force: true, recursive: true });
      await promisify(fs.rename)(
        path.resolve(tmpExtractDir, 'Memurai'),
        path.resolve(extractDir, 'Memurai')
      );
    }
  }

  /**
   * Downlaod given httpOptions to tempDownloadLocation, then move it to downloadLocation
   * @param httpOptions The httpOptions directly passed to https.get
   * @param downloadLocation The location the File should be after the download
   * @param tempDownloadLocation The location the File should be while downloading
   */
  async httpDownload(
    httpOptions: HttpDownloadOptions,
    downloadLocation: string,
    tempDownloadLocation: string
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const fileStream = fs.createWriteStream(tempDownloadLocation);

      log(`trying to download ${httpOptions.protocol}//${httpOptions.hostname}${httpOptions.path}`);
      (httpOptions.protocol === 'https:' ? https : http)
        .get(httpOptions as any, (response) => {
          // "as any" because otherwise the "agent" wouldnt match
          if (response.statusCode != 200) {
            if (response.statusCode === 404) {
              reject(
                new Error(
                  'Status Code is 404\n' +
                    "This means that the requested version doesn't exist\n" +
                    `  Used Url: "${httpOptions.protocol}//${httpOptions.hostname}${httpOptions.path}"\n` +
                    "Try to use different version 'new RedisMemoryServer({ binary: { version: 'X.Y.Z' } })'\n"
                )
              );
              return;
            }
            if (
              typeof response.statusCode === 'number' &&
              response.statusCode >= 300 &&
              response.statusCode < 400
            ) {
              if (typeof response.headers['location'] !== 'string') {
                reject(new Error('Missing location header in redirect response'));
                return;
              }
              const nextUrlObj = url.parse(response.headers['location']);
              if (!nextUrlObj.hostname || !nextUrlObj.path) {
                throw new Error(`Received incorrect redirect url: ${response.headers['location']}`);
              }
              this.httpDownload(
                {
                  ...httpOptions,
                  hostname: nextUrlObj.hostname,
                  port: nextUrlObj.port || '443',
                  path: nextUrlObj.path,
                  protocol: nextUrlObj.protocol || 'https:',
                },
                downloadLocation,
                tempDownloadLocation
              ).then(resolve, reject);
              return;
            }
            reject(new Error('Status Code isnt 200!'));
            return;
          }
          this.dlProgress.current = 0;
          this.dlProgress.length =
            typeof response.headers['content-length'] == 'string'
              ? parseInt(response.headers['content-length'], 10)
              : Infinity;
          this.dlProgress.totalMb = Math.round((this.dlProgress.length / 1048576) * 10) / 10;

          response.pipe(fileStream);

          fileStream.on('finish', async () => {
            if (
              this.dlProgress.length !== Infinity &&
              this.dlProgress.current < this.dlProgress.length
            ) {
              const downloadUrl =
                this._downloadingUrl ||
                `${httpOptions.protocol}//${httpOptions.hostname}/${httpOptions.path}`;
              reject(
                new Error(
                  `Too small (${this.dlProgress.current} bytes) redis-server binary downloaded from ${downloadUrl}`
                )
              );
              return;
            }

            fileStream.close();
            await promisify(fs.rename)(tempDownloadLocation, downloadLocation);
            log(`moved ${tempDownloadLocation} to ${downloadLocation}`);

            resolve(downloadLocation);
          });

          response.on('data', (chunk: any) => {
            this.printDownloadProgress(chunk);
          });
        })
        .on('error', (e: Error) => {
          // log it without having debug enabled
          console.error(`Couldnt download ${httpOptions.path}!`, e.message);
          reject(e);
        });
    });
  }

  /**
   * Print the Download Progress to STDOUT
   * @param chunk A chunk to get the length
   */
  printDownloadProgress(chunk: { length: number }): void {
    this.dlProgress.current += chunk.length;

    const now = Date.now();
    if (now - this.dlProgress.lastPrintedAt < 2000) {
      return;
    }
    this.dlProgress.lastPrintedAt = now;

    const percentComplete =
      Math.round(((100.0 * this.dlProgress.current) / this.dlProgress.length) * 10) / 10;
    const mbComplete = Math.round((this.dlProgress.current / 1048576) * 10) / 10;

    const crReturn = '\r';
    const progressMessage =
      this.dlProgress.length < Infinity
        ? `${percentComplete} % (${mbComplete}mb / ${this.dlProgress.totalMb}mb)}`
        : `${mbComplete}mb`;
    const message = `Downloading ${this.getFlavorFriendlyName()} ${this.version}: ${progressMessage}${crReturn}`;
    if (process.stdout.isTTY) {
      // if TTY overwrite last line over and over until finished
      process.stdout.write(message);
    } else {
      console.log(message);
    }
  }

  /**
   * Make and install given extracted directory
   * @param extractDir Extracted directory location
   * @returns void
   */
  async makeInstall(extractDir: string): Promise<void> {
    const binaryName = this.getFlavorBinaryName();
    log(`makeInstall(): ${extractDir}`);
    const makeFileContents = (
      await promisify(fs.readFile)(path.resolve(extractDir, 'Makefile'))
    ).toString();
    const makeArgs: string[] = [
      // skip building modules in redis 8.10 and above (which started building modules, by default),
      // since they require new dependencies that users may not have
      ...(/\nbuild:/.test(makeFileContents) ? ['build', 'redis'] : []),
      // https://github.com/redis/redis/issues/12759
      'JEMALLOC_CONFIGURE_OPTS=--with-lg-vaddr=48',
    ];
    await promisify(exec)(`make${makeArgs.map((arg) => ` ${arg}`).join('')}`, {
      cwd: extractDir,
    });
    await promisify(fs.copyFile)(
      path.resolve(extractDir, 'src', binaryName),
      path.resolve(extractDir, '..', binaryName)
    );
    await promisify(fs.rm)(extractDir, { force: true, recursive: true });
  }

  /**
   * copy binary to parent folder and delete given extracted directory
   * @param extractDir Extracted directory location
   * @returns void
   */
  async makeInstallWin32(extractDir: string): Promise<void> {
    log(`makeInstallWin32(): ${extractDir}`);
    await new Promise<void>((resolve, reject) => {
      fs.cp(
        path.resolve(extractDir, 'Memurai'),
        path.resolve(extractDir, '..'),
        { recursive: true },
        (err: Error | null) => (err ? reject(err) : resolve())
      );
    });
    await promisify(fs.rm)(extractDir, { force: true, recursive: true });
  }

  /**
   * Test if the location given is already used
   * Does *not* dereference links
   * @param location The Path to test
   */
  async locationExists(location: string): Promise<boolean> {
    try {
      await promisify(fs.lstat)(location);
      return true;
    } catch (e: any) {
      if (e.code !== 'ENOENT') {
        throw e;
      }
      return false;
    }
  }

  /**
   * Get the name of the version directory
   */
  getVersionDir(): string {
    // for backwards compatibility from before we had the `flavor` option,
    // skip the `flavor` prefix for `redis`, which was the only `flavor`
    return this.flavor === 'redis' ? this.version : `${this.flavor}-${this.version}`;
  }

  /**
   * Get the download filename
   * @param filename The original filename from the request url
   */
  getDownloadLocationFilename(filename: string): string {
    // for backwards compatibility from before we had the `flavor` option,
    // skip the `flavor` prefix for `redis`, which was the only `flavor`
    return this.flavor === 'redis' ? filename : `${this.flavor}-${filename}`;
  }

  /**
   * Get the binary name for a flavor
   */
  getFlavorBinaryName(): string {
    return {
      redis: 'redis-server',
      valkey: 'valkey-server',
    }[this.flavor];
  }

  /**
   * Get the friendly name for a flavor
   */
  getFlavorFriendlyName(): string {
    return {
      redis: 'Redis',
      valkey: 'Valkey',
    }[this.flavor];
  }
}
