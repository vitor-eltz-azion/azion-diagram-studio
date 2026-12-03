/**
 * This file was automatically generated based on your preset configuration.
 *
 * For better type checking and IntelliSense:
 * 1. Install azion config as dev dependency:
 *    npm install -D @aziontech/config
 *
 * 2. Use defineConfig:
 *    import { defineConfig } from '@aziontech/config'
 *
 * 3. Replace the configuration with defineConfig:
 *    export default defineConfig({
 *      // Your configuration here
 *    })
 *
 * For more configuration options, visit:
 * https://github.com/aziontech/lib/tree/main/packages/config
 */

export default {
  build: {
    preset: 'nuxt',
    polyfills: true
  },
  storage: [
    {
      name: 'diagram',
      workloadsAccess: 'read_only',
      dir: '.output/public',
      prefix: '20261203152023'
    }
  ],
  firewall: [],
  functions: [
    {
      name: 'azion-diagram',
      path: './functions/handler.js',
      runtime: 'azion_js',
      executionEnvironment: 'application',
      active: true,
      bindings: {
        storage: {
          bucket: 'diagram',
          prefix: '20261203152023'
        }
      }
    }
  ],
  applications: [
    {
      name: 'azion-diagram',
      active: true,
      debug: false,
      edgeCacheEnabled: true,
      functionsEnabled: true,
      applicationAcceleratorEnabled: true,
      imageProcessorEnabled: false,
      cache: [
        {
          name: 'azion-diagram',
          stale: false,
          browser: {
            maxAgeSeconds: 7200
          },
          edge: {
            maxAgeSeconds: 7200
          },
          methods: {
            post: false,
            options: false
          },
          queryStringSort: false,
          tieredCache: {
            enabled: false
          },
          cacheByQueryString: {
            option: 'ignore',
            list: []
          },
          cacheByCookie: {
            option: 'ignore',
            list: []
          }
        }
      ],
      rules: {
        request: [
          {
            name: 'Nuxt Static Assets and set cache policy',
            description:
              'Serve Nuxt static assets through edge connector and set cache policy',
            active: true,
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument: '^/_nuxt/'
                }
              ]
            ],
            behaviors: [
              {
                type: 'set_connector',
                attributes: {
                  value: 'azion-diagram'
                }
              },
              {
                type: 'set_cache_policy',
                attributes: {
                  value: 'azion-diagram'
                }
              },
              {
                type: 'deliver'
              }
            ]
          },
          {
            name: 'Redirect to index.html for Subpaths',
            description: 'Handle subpath requests by rewriting to index.html',
            active: true,
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument: '^(?!.*/$)(?![sS]*.[a-zA-Z0-9]+$).*'
                }
              ]
            ],
            behaviors: [
              {
                type: 'set_connector',
                attributes: {
                  value: 'azion-diagram'
                }
              },
              {
                type: 'rewrite_request',
                attributes: {
                  value: '${uri}/index.html'
                }
              }
            ]
          },
          {
            name: 'Redirect to index.html',
            description: 'Handle directory requests by rewriting to index.html',
            active: true,
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument: '.*/$'
                }
              ]
            ],
            behaviors: [
              {
                type: 'set_connector',
                attributes: {
                  value: 'azion-diagram'
                }
              },
              {
                type: 'rewrite_request',
                attributes: {
                  value: '${uri}index.html'
                }
              },
              {
                type: 'deliver'
              }
            ]
          },
          {
            name: 'Execute Nuxt Function when starts with /api/_content',
            description:
              'Handle @nuxt/content API requests - executes Nuxt function for content management endpoints. Remove this rule if your project does not use the @nuxt/content library.',
            active: true,
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'starts_with',
                  argument: '/api/_content'
                }
              ]
            ],
            behaviors: [
              {
                type: 'run_function',
                attributes: {
                  value: 'azion-diagram'
                }
              },
              {
                type: 'forward_cookies'
              },
              {
                type: 'deliver'
              }
            ]
          },
          {
            name: 'Deliver Static Assets and set cache policy',
            description:
              'Deliver static assets directly from storage and set cache policy',
            active: true,
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument:
                    '.(jpg|jpeg|png|gif|bmp|webp|svg|ico|ttf|otf|woff|woff2|eot|pdf|doc|docx|xls|xlsx|ppt|pptx|mp4|webm|mp3|wav|ogg|css|js|json|xml|html|txt|csv|zip|rar|7z|tar|gz|webmanifest|map|md|yaml|yml)$'
                }
              ]
            ],
            behaviors: [
              {
                type: 'set_connector',
                attributes: {
                  value: 'azion-diagram'
                }
              },
              {
                type: 'set_cache_policy',
                attributes: {
                  value: 'azion-diagram'
                }
              },
              {
                type: 'deliver'
              }
            ]
          },
          {
            name: 'Execute Nuxt Function',
            description: 'Execute Nuxt function for all requests',
            active: true,
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'matches',
                  argument: '^/'
                }
              ]
            ],
            behaviors: [
              {
                type: 'run_function',
                attributes: {
                  value: 'azion-diagram'
                }
              },
              {
                type: 'forward_cookies'
              }
            ]
          }
        ],
        response: [
          {
            name: 'enable gzip',
            active: true,
            criteria: [
              [
                {
                  variable: '${request_uri}',
                  conditional: 'if',
                  operator: 'exists'
                }
              ]
            ],
            behaviors: [
              {
                type: 'enable_gzip'
              }
            ]
          },
          {
            name: 'debug',
            active: true,
            criteria: [
              [
                {
                  variable: '${uri}',
                  conditional: 'if',
                  operator: 'starts_with',
                  argument: '/'
                }
              ]
            ],
            behaviors: [
              {
                type: 'add_response_header',
                attributes: {
                  value: 'debug: v1'
                }
              }
            ]
          }
        ]
      },
      functionsInstances: [
        {
          name: 'azion-diagram',
          ref: 'azion-diagram',
          active: true
        }
      ]
    }
  ],
  connectors: [
    {
      name: 'azion-diagram',
      active: true,
      type: 'storage',
      attributes: {
        bucket: 'diagram',
        prefix: '20261203152023'
      }
    }
  ],
  workloads: [
    {
      name: 'azion-diagram',
      active: true,
      infrastructure: 1,
      workloadDomainAllowAccess: true,
      domains: ['diagramstudio.azion.app'],
      tls: {
        certificate: null,
        minimumVersion: 'tls_1_3'
      },
      protocols: {
        http: {
          versions: ['http1', 'http2', 'http3'],
          httpPorts: [80],
          httpsPorts: [443],
          quicPorts: [443]
        }
      },
      deployments: [
        {
          name: 'azion-diagram',
          current: true,
          active: true,
          strategy: {
            type: 'default',
            attributes: {
              application: 'azion-diagram',
              firewall: null,
              customPage: null
            }
          }
        }
      ]
    }
  ],
  version: 4
}
