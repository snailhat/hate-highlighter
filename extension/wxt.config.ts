import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
    manifest: {
    action: {
      default_title: 'Hate Highlighter',
    },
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
