import resolveConfig from './resolve-config';
import debug from 'debug';
import { RedisBinaryFlavor, LATEST_VERSION } from './RedisBinary';
import https from 'https';
import { IncomingMessage } from 'http';

const log = debug('RedisMS:RedisBinaryDownloadUrl');

export interface RedisBinaryDownloadUrlOpts {
  flavor: RedisBinaryFlavor;
  version: string;
}

/**
 * Download URL generator
 */
export default class RedisBinaryDownloadUrl {
  flavor: RedisBinaryFlavor;
  version: string;

  constructor({ flavor, version }: RedisBinaryDownloadUrlOpts) {
    this.flavor = flavor;
    this.version = version;
  }

  /**
   * Assemble the URL to download
   * Calls all the necessary functions to determine the URL
   */
  async getDownloadUrl(): Promise<string> {
    const downloadUrl = resolveConfig('DOWNLOAD_URL');
    if (downloadUrl) {
      log(`Using "${downloadUrl}" as the Download-URL`);
      return downloadUrl;
    }

    if (process.platform === 'win32') {
      log('Getting download link from Memurai');
      const response = await new Promise<IncomingMessage>((resolve, reject) => {
        https.get(
          `https://vars.memurai.com/api/request-download-link?version=windows-${this.flavor}`,
          (response) => {
            if (response.statusCode !== 200) {
              return reject(new Error("Memurai Status code isn't 200!"));
            }
            resolve(response);
          }
        );
      });
      const chunks = [];
      for await (const chunk of response) {
        chunks.push(chunk);
      }
      const { url } = JSON.parse(Buffer.concat(chunks).toString());
      log('Got download link from Memurai');
      return url;
    }

    if (this.flavor === 'valkey') {
      const resolvedVersion =
        this.version === LATEST_VERSION ? await this.getValkeyStableVersion() : this.version;
      const archive = `${resolvedVersion}.tar.gz`;
      log(`Using "${archive}" as the Archive String`);

      const mirror =
        resolveConfig('DOWNLOAD_MIRROR') ?? 'https://github.com/valkey-io/valkey/archive/refs/tags';
      log(`Using "${mirror}" as the mirror`);

      return `${mirror}/${archive}`;
    }

    const archive = await this.getArchiveName();
    log(`Using "${archive}" as the Archive String`);

    const mirror = resolveConfig('DOWNLOAD_MIRROR') ?? 'https://download.redis.io';
    log(`Using "${mirror}" as the mirror`);

    return this.version === LATEST_VERSION
      ? `${mirror}/${archive}`
      : `${mirror}/releases/${archive}`;
  }

  /**
   * Get the archive
   * Version independent
   */
  async getArchiveName(): Promise<string> {
    return `redis-${this.version}.tar.gz`;
  }

  /**
   * Get the Valkey stable version
   */
  async getValkeyStableVersion(): Promise<string> {
    log('Getting Valkey stable version');
    const response = await new Promise<IncomingMessage>((resolve, reject) => {
      https.get('https://valkey.io/download/', (response) => {
        if (response.statusCode !== 200) {
          return reject(new Error("Valkey Status code isn't 200!"));
        }
        resolve(response);
      });
    });
    const chunks = [];
    for await (const chunk of response) {
      chunks.push(chunk);
    }
    const html = Buffer.concat(chunks).toString();
    const releaseTextMatch = html.match(/Latest release: Valkey ([^<]+)/);
    if (!releaseTextMatch) {
      throw new Error('Failed to parse Valkey Download HTML!');
    }
    const version = releaseTextMatch[1];
    log('Got Valkey stable version');
    return version;
  }
}
