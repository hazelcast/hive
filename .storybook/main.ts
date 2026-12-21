import type { StorybookConfig } from '@storybook/react-webpack5'

import { createRequire } from 'module'
import { join, dirname } from 'path'

const require = createRequire(import.meta.url)

/**
 * This function is used to resolve the absolute path of a package.
 * It is needed in projects that use Yarn PnP or are set up within a monorepo.
 */
function getAbsolutePath(value: string): any {
  return dirname(require.resolve(join(value, 'package.json')))
}
const config: StorybookConfig = {
  stories: ['../__stories__/**/*.mdx', '../__stories__/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  staticDirs: ['../assets', '../styles'],
  addons: [
    getAbsolutePath('@storybook/addon-webpack5-compiler-swc'),
    getAbsolutePath('@storybook/addon-docs'),
    getAbsolutePath('@storybook/addon-onboarding'),
    getAbsolutePath('@chromatic-com/storybook'),
  ],
  framework: {
    name: getAbsolutePath('@storybook/react-webpack5'),
    options: {},
  },
  // Match tsconfig's classic JSX runtime used by the library build. With the automatic runtime React 19
  // ignores defaultProps on forwardRef components, which breaks nuka-carousel.
  swc: (config) => ({
    ...config,
    jsc: {
      ...config.jsc,
      transform: {
        ...config.jsc?.transform,
        react: {
          ...config.jsc?.transform?.react,
          runtime: 'classic',
        },
      },
    },
  }),
  webpackFinal: (config) => {
    config.module.rules = [
      ...config.module.rules.filter((rule) => {
        if (typeof rule === 'object' && rule.test) {
          return !rule.test.toString().includes('.css')
        }

        return true
      }),
      {
        test: /\.css$/,
        include: /\.module\.css$/,
        sideEffects: true,
        use: [
          'style-loader',
          {
            loader: 'css-loader',
            options: {
              modules: {
                namedExport: false,
                localIdentName: '[name]___[local]',
              },
            },
          },
        ],
      },
      {
        test: /\.css$/,
        exclude: /\.module\.css$/,
        sideEffects: true,
        use: ['style-loader', 'css-loader'],
      },
    ]
    return config
  },
}
export default config
