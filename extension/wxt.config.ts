import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  manifest: {
    permissions: ['storage'],
    action: {
      default_title: 'Hate Highlighter',
    },
    web_accessible_resources: [
      {
        resources: ['words.json'],
        matches: ['<all_urls>'],
      },
    ],
    browser_specific_settings: {
      gecko: {
        id: 'hate-highlighter@snailhat.com',
        data_collection_permissions: {
          required: ['none'],
        },
      },
    },
  },
});
