# Envision by Sitevision [![Envision CI](https://github.com/sitevision/envision/actions/workflows/build-envision-and-docs.yml/badge.svg)](https://github.com/sitevision/envision/actions/workflows/build-envision-and-docs.yml)

An open-source UI library for [Sitevision](https://www.sitevision.se/).
You can view the documentation and examples at [https://envisionui.io/](https://envisionui.io/)

## Getting started

1. Clone the repository `git clone https://github.com/sitevision/envision.git`
2. Change to the repo folder `cd envision`
3. Run `yarn install` to install dependencies
4. Run `yarn build`
5. Run `yarn dev` to start local server
6. Visit [http://localhost:8000](http://localhost:8000)

## To build

Run `yarn build`

## Component tests

Run `yarn playwright install chromium firefox` once to install the test browsers, then run `yarn test` to build and test the documentation examples. The suite runs in Chromium, with an additional Firefox check for the native Select fallback. Use `yarn playwright test` to rerun the suite against an existing build. GitHub Actions runs the tests on pull requests.

## Accessibility

Read the [Envision accessibility statement](ACCESSIBILITY.md) for accessibility goals, known limitations, and ways to report a barrier.

## License information

Code copyright 2017-2026, Sitevision AB. Code is released under the
[MIT license](https://github.com/sitevision/envision/blob/master/LICENSE)

## Supported browsers

Envision supports the **latest, stable releases** of all major browsers.
