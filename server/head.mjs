// 화면에 붙이는 보안 머리글. 파일에는 build.mjs가 _headers로, 첫 화면에는 서버가 붙인다
export const HEAD = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Strict-Transport-Security": "max-age=31536000",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' blob:; manifest-src 'self'; connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'"
};

// 브라우저가 보낸 출처 전체를 비교한다. 샌드박스의 'null'도 예외 없이 거절한다.
export const sameOrigin = (headers, url) => headers.get('origin') === url.origin;
