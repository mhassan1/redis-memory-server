# Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [0.18.2](https://github.com/mhassan1/redis-memory-server/compare/v0.18.1...v0.18.2) (2026-12-23)

### Bug Fixes

* fix memurai download request hostname ([d25ab73](https://github.com/mhassan1/redis-memory-server/commit/d25ab7343bb14cc253a6fa615ec43853d20efadc))

## [0.18.1](https://github.com/mhassan1/redis-memory-server/compare/v0.18.0...v0.18.1) (2026-12-03)

### Bug Fixes

* bump vulnerable runtime dependency `tar` ([db0ecf5](https://github.com/mhassan1/redis-memory-server/commit/db0ecf55d48f6329a82ee8016f9672a36682d86b))

## [0.18.0](https://github.com/mhassan1/redis-memory-server/compare/v0.17.2...v0.18.0) (2026-12-03)

### Features

* add valkey support ([7f6a884](https://github.com/mhassan1/redis-memory-server/commit/7f6a884728a1d0339123c18468a3aa992ea424e9))

### [0.17.2](https://github.com/mhassan1/redis-memory-server/compare/v0.17.1...v0.17.2) (2026-11-10)


### Bug Fixes

* remove vulnerable runtime dependency `glob` ([324c20c](https://github.com/mhassan1/redis-memory-server/commit/324c20c191e727556a9319f0eced47af5c7e3eb7))

### [0.17.1](https://github.com/mhassan1/redis-memory-server/compare/v0.17.0...v0.17.1) (2026-07-30)


### Bug Fixes

* disable modules for redis 8.10 ([86e021f](https://github.com/mhassan1/redis-memory-server/commit/86e021f02a6695baa32148f9fa7ae3d2fce39265))

## [0.17.0](https://github.com/mhassan1/redis-memory-server/compare/v0.16.1...v0.17.0) (2026-06-22)


### ⚠ BREAKING CHANGES

* remove unnecessary `.zip` support

### Features

* remove unnecessary `.zip` support ([bcf5eab](https://github.com/mhassan1/redis-memory-server/commit/bcf5eabd6c22018dd15503b72535b93fe1099247))

### [0.16.1](https://github.com/mhassan1/redis-memory-server/compare/v0.16.0...v0.16.1) (2026-04-23)


### Bug Fixes

* remove vulnerable dependency `uuid` ([19fdb73](https://github.com/mhassan1/redis-memory-server/commit/19fdb73f19a54d1fb2eada76ee80e9a8318806a1))

## [0.16.0](https://github.com/mhassan1/redis-memory-server/compare/v0.15.1...v0.16.0) (2026-01-29)


### Features

* add support for `configProvider` configuration ([992d849](https://github.com/mhassan1/redis-memory-server/commit/992d849273cc91b440832a6524ebb713fa400d96))
* add support for booleans in `package.json` config ([ef8d722](https://github.com/mhassan1/redis-memory-server/commit/ef8d7224dd879dd521379da6384487e466918f7c))

### [0.15.1](https://github.com/mhassan1/redis-memory-server/compare/v0.15.0...v0.15.1) (2026-01-29)


### Bug Fixes

* update node version in readme ([2fc31e4](https://github.com/mhassan1/redis-memory-server/commit/2fc31e4b68e554a248f1f1ca5d5d23f83724b811))

## [0.15.0](https://github.com/mhassan1/redis-memory-server/compare/v0.14.1...v0.15.0) (2026-01-20)


### ⚠ BREAKING CHANGES

* drop support for node 16 and below

### Features

* bump vulnerable dependency `tar` ([19f2e5f](https://github.com/mhassan1/redis-memory-server/commit/19f2e5ff823e023af570f6ec4d8111a15c615f4b))
* drop support for node 16 and below ([6f65a8d](https://github.com/mhassan1/redis-memory-server/commit/6f65a8d578af0448b4754dea2b19736eb7769142))

### [0.14.1](https://github.com/mhassan1/redis-memory-server/compare/v0.14.0...v0.14.1) (2025-12-19)


### Bug Fixes

* add support for spaces in windows target directory ([4b047a2](https://github.com/mhassan1/redis-memory-server/commit/4b047a242e1f183c26fa0e94d7422d66f9550dc9))

## [0.14.0](https://github.com/mhassan1/redis-memory-server/compare/v0.13.0...v0.14.0) (2025-10-27)


### Features

* add support for `ignoreDownloadCache` option ([013c480](https://github.com/mhassan1/redis-memory-server/commit/013c4806d5c8944617a564ece69d4adf41274965))


### Bug Fixes

* add debug log for already available binary ([e4ef4cc](https://github.com/mhassan1/redis-memory-server/commit/e4ef4cc93ef332fcfc97b69c678fd47b1f170733))
* fix typo in `RedisBinaryDownload` ([8e39a83](https://github.com/mhassan1/redis-memory-server/commit/8e39a832ee8904e10a02a207e7e183c5a7bd8d87))

## [0.13.0](https://github.com/mhassan1/redis-memory-server/compare/v0.12.1...v0.13.0) (2025-08-18)


### Features

* switch to memurai on windows ([c839bec](https://github.com/mhassan1/redis-memory-server/commit/c839bec794f6b98b3331401fd1e6764dad995d3b))

### [0.12.1](https://github.com/mhassan1/redis-memory-server/compare/v0.12.0...v0.12.1) (2025-01-14)


### Bug Fixes

* forcefully use previous port after stopping and restarting ([307de1e](https://github.com/mhassan1/redis-memory-server/commit/307de1e48627da5ef184b9d4ac5f8be64819e5bd))

## [0.12.0](https://github.com/mhassan1/redis-memory-server/compare/v0.11.0...v0.12.0) (2025-01-13)


### Bug Fixes

* keep same port after stopping and restarting ([4d565d5](https://github.com/mhassan1/redis-memory-server/commit/4d565d51ea24e6310393900452305300021de2fd))
* resolving a typo in a debug message ([74b4c29](https://github.com/mhassan1/redis-memory-server/commit/74b4c297313c884754e75b04d264bed4832ae14f))

## [0.11.0](https://github.com/mhassan1/redis-memory-server/compare/v0.10.0...v0.11.0) (2024-07-01)


### Features

* remove usage of mkdirp package ([#36](https://github.com/mhassan1/redis-memory-server/issues/36)) ([206d7e0](https://github.com/mhassan1/redis-memory-server/commit/206d7e077219507dec1ae053e2f1a46425fd3866))

## [0.10.0](https://github.com/mhassan1/redis-memory-server/compare/v0.9.0...v0.10.0) (2023-11-27)


### Features

* specify `JEMALLOC_CONFIGURE_OPTS` ([2c6d05b](https://github.com/mhassan1/redis-memory-server/commit/2c6d05b05b8b094d762dcdcbef0451e0ebb6715f))

## [0.9.0](https://github.com/mhassan1/redis-memory-server/compare/v0.8.0...v0.9.0) (2023-11-02)


### Features

* find cache dir recursively ([51477f4](https://github.com/mhassan1/redis-memory-server/commit/51477f4ae1feb1b66ce069f5b330e5fd5d9dfde7))

## [0.8.0](https://github.com/mhassan1/redis-memory-server/compare/v0.7.0...v0.8.0) (2023-10-27)


### Features

* start server via npx ([2a8dae2](https://github.com/mhassan1/redis-memory-server/commit/2a8dae2399d17c94d1fdecc0b363cf89ad51ff87))
* start server via npx ([f2b2f6a](https://github.com/mhassan1/redis-memory-server/commit/f2b2f6a58c628933661b55d86927a9ccb7e9023a))
* start server via npx ([9203c43](https://github.com/mhassan1/redis-memory-server/commit/9203c432789f57eacdff0204d09d18c571688405))


### Bug Fixes

* move `catch` block outside iife in `bin` ([d923c1a](https://github.com/mhassan1/redis-memory-server/commit/d923c1aa2a8ff637120fcde70dea985947cbaa57))

## [0.7.0](https://github.com/mhassan1/redis-memory-server/compare/v0.6.0...v0.7.0) (2023-07-06)


### ⚠ BREAKING CHANGES

* drop support for node 14 and below

### Features

* drop support for node 14 and below ([09d5807](https://github.com/mhassan1/redis-memory-server/commit/09d5807b9cfb0d0f275d03989125aae1facd9f17))

## [0.6.0](https://github.com/mhassan1/redis-memory-server/compare/v0.5.0...v0.6.0) (2022-08-31)


### Features

* enable binary download via http protocol ([74780e1](https://github.com/mhassan1/redis-memory-server/commit/74780e158037fe8ffeac0079d849fe08f7339800))

## [0.5.0](https://github.com/mhassan1/redis-memory-server/compare/v0.4.0...v0.5.0) (2021-09-29)


### Features

* exclude `/releases` from download url for most recent stable ([dd8aa68](https://github.com/mhassan1/redis-memory-server/commit/dd8aa68f1627ccc29bc2785bbd9cb1e418b97912))

## [0.4.0](https://github.com/mhassan1/redis-memory-server/compare/v0.3.1...v0.4.0) (2021-09-23)


### Features

* add windows support ([6895a5ec](https://github.com/mhassan1/redis-memory-server/commit/6895a5ecda37c1ca2c1183541a221ef1cc1a8a0d))

### [0.3.1](https://github.com/mhassan1/redis-memory-server/compare/v0.3.0...v0.3.1) (2021-02-11)


### Bug Fixes

* add missing `systemBinary` to `RedisBinaryOpts` ([44de1ff](https://github.com/mhassan1/redis-memory-server/commit/44de1ff65420300c682c6b0f20c94d8d35c8d811))

## [0.3.0](https://github.com/mhassan1/redis-memory-server/compare/v0.2.0...v0.3.0) (2021-02-11)


### ⚠ BREAKING CHANGES

* move package.json configurations out of config block

### Features

* move package.json configurations out of config block ([412c3d7](https://github.com/mhassan1/redis-memory-server/commit/412c3d7c08afa26e22395926ac866566f7926073))

## [0.2.0](https://github.com/mhassan1/redis-memory-server/compare/v0.1.0...v0.2.0) (2021-02-11)


### Features

* combine configs from all package.json files in hierarchy ([2243950](https://github.com/mhassan1/redis-memory-server/commit/2243950aaa897f5cbb31fcd70f3741135bc7d772))


### Bug Fixes

* exit postinstall script with error on failed install ([95f7ebd](https://github.com/mhassan1/redis-memory-server/commit/95f7ebdab66fd4000cce79f88b5755abb23d3acf))
* readme typos ([0488c41](https://github.com/mhassan1/redis-memory-server/commit/0488c41c81ba79dd0049adc195304767fe07226d))

## 0.1.0 (2021-02-11)


### Features

* first release ([e65b920](https://github.com/mhassan1/redis-memory-server/commit/e65b92045020abdb3c9cdf6368c3f0e0972e2102))
