import RedisBinaryDownloadUrl from '../RedisBinaryDownloadUrl';

describe('RedisBinaryDownloadUrl', () => {
  describe('getDownloadUrl()', () => {
    describe('for mac (redis)', () => {
      let originalPlatform: string;
      beforeAll(() => {
        originalPlatform = process.platform;
        Object.defineProperty(process, 'platform', {
          value: 'darwin',
        });
      });

      afterAll(() => {
        Object.defineProperty(process, 'platform', {
          value: originalPlatform,
        });
      });

      it('stable', async () => {
        const du = new RedisBinaryDownloadUrl({
          flavor: 'redis',
          version: 'stable',
        });
        expect(await du.getDownloadUrl()).toBe('https://download.redis.io/redis-stable.tar.gz');
      });

      it('6.0.10', async () => {
        const du = new RedisBinaryDownloadUrl({
          flavor: 'redis',
          version: '6.0.10',
        });
        expect(await du.getDownloadUrl()).toBe(
          'https://download.redis.io/releases/redis-6.0.10.tar.gz'
        );
      });
    });

    describe('for win32 (redis)', () => {
      let originalPlatform: string;
      beforeAll(() => {
        originalPlatform = process.platform;
        Object.defineProperty(process, 'platform', {
          value: 'win32',
        });
      });

      afterAll(() => {
        Object.defineProperty(process, 'platform', {
          value: originalPlatform,
        });
      });

      it('stable', async () => {
        const du = new RedisBinaryDownloadUrl({
          flavor: 'redis',
          version: 'stable',
        });
        expect(await du.getDownloadUrl()).toMatch(
          /^https:\/\/download\.memurai\.com\/Memurai-Developer\/.+\/Memurai-for-Redis-.+\.msi/
        );
      });

      it('6.0.10', async () => {
        const du = new RedisBinaryDownloadUrl({
          flavor: 'redis',
          version: '6.0.10',
        });
        expect(await du.getDownloadUrl()).toMatch(
          /^https:\/\/download\.memurai\.com\/Memurai-Developer\/.+\/Memurai-for-Redis-.+\.msi/
        );
      });
    });

    describe('for mac (valkey)', () => {
      let originalPlatform: string;
      beforeAll(() => {
        originalPlatform = process.platform;
        Object.defineProperty(process, 'platform', {
          value: 'darwin',
        });
      });

      afterAll(() => {
        Object.defineProperty(process, 'platform', {
          value: originalPlatform,
        });
      });

      it('stable', async () => {
        const du = new RedisBinaryDownloadUrl({
          flavor: 'valkey',
          version: 'stable',
        });
        expect(await du.getDownloadUrl()).toMatch(
          /^https:\/\/github\.com\/valkey-io\/valkey\/archive\/refs\/tags\/.+\.tar\.gz$/
        );
      });

      it('6.0.10', async () => {
        const du = new RedisBinaryDownloadUrl({
          flavor: 'valkey',
          version: '6.0.10',
        });
        expect(await du.getDownloadUrl()).toBe(
          'https://github.com/valkey-io/valkey/archive/refs/tags/6.0.10.tar.gz'
        );
      });
    });

    describe('for win32 (valkey)', () => {
      let originalPlatform: string;
      beforeAll(() => {
        originalPlatform = process.platform;
        Object.defineProperty(process, 'platform', {
          value: 'win32',
        });
      });

      afterAll(() => {
        Object.defineProperty(process, 'platform', {
          value: originalPlatform,
        });
      });

      it('stable', async () => {
        const du = new RedisBinaryDownloadUrl({
          flavor: 'valkey',
          version: 'stable',
        });
        expect(await du.getDownloadUrl()).toMatch(
          /^https:\/\/download\.memurai\.com\/Memurai-Developer\/.+\/Memurai-Developer-.+\.msi/
        );
      });

      it('6.0.10', async () => {
        const du = new RedisBinaryDownloadUrl({
          flavor: 'valkey',
          version: '6.0.10',
        });
        expect(await du.getDownloadUrl()).toMatch(
          /^https:\/\/download\.memurai\.com\/Memurai-Developer\/.+\/Memurai-Developer-.+\.msi/
        );
      });
    });
  });
});
