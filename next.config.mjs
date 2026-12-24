export default {
  images:{
    formats:['image/avif','image/webp'], /* Next serves WebP/AVIF automatically */
    deviceSizes:[390,640,828,1080,1200,1600],
    imageSizes:[320,480,640],
    minimumCacheTTL:86400,
    dangerouslyAllowSVG:true, /* local generated SVG placeholders */
    contentDispositionType:'attachment',
    contentSecurityPolicy:"default-src 'self'; script-src 'none'; sandbox;",
  },
};
