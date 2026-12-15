import { NextResponse, type NextRequest } from "next/server";

/** 文字列を一定時間で比較する（タイミング攻撃対策） */
function safeEqual(a: string, b: string): boolean {
  const length = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < length; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/** /admin 配下を Basic 認証で保護する。ID・パスワードは環境変数で指定 */
export function proxy(request: NextRequest) {
  const user = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASSWORD;

  // 環境変数が未設定のときは、誰でも入れる状態にせず閉じておく
  if (!user || !password) {
    return new NextResponse("管理画面の認証情報が設定されていません", {
      status: 503,
    });
  }

  const header = request.headers.get("authorization");
  if (header?.startsWith("Basic ")) {
    try {
      const decoded = new TextDecoder().decode(
        Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)),
      );
      const sep = decoded.indexOf(":");
      if (
        sep >= 0 &&
        safeEqual(decoded.slice(0, sep), user) &&
        safeEqual(decoded.slice(sep + 1), password)
      ) {
        return NextResponse.next();
      }
    } catch {
      // 不正な形式は認証失敗として扱う
    }
  }

  return new NextResponse("認証が必要です", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="admin", charset="UTF-8"' },
  });
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
