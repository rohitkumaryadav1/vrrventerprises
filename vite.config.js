export default {
  build: {target:'esnext',rollupOptions:{output:{manualChunks:{three:['three']}}}},
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/photos/**/*.eml', '**/*.eml', '**/old-*'] }
  }
}
