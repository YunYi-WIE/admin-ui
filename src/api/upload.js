/**
 * 运营后台上传图片到与 C 端相同的 OSS 接口（需已登录，角色 >= user 即可）
 * 使用 fetch，避免 axios 实例默认 application/json 覆盖 multipart boundary。
 */
export async function uploadImageFile(file, filename) {
  const name =
    filename ||
    (typeof File !== 'undefined' && file instanceof File && file.name) ||
    'image.jpg';
  const fd = new FormData();
  fd.append('file', file, name);

  const token = localStorage.getItem('token');
  /** @type {Record<string, string>} */
  const headers = {};
  if (token) {
    headers.Authorization = token;
    headers.satoken = token;
  }

  const rawBase = import.meta.env.VITE_API_BASE_URL;
  const path =
    rawBase === '' || rawBase === undefined
      ? '/api/upload/image'
      : `${String(rawBase).replace(/\/$/, '')}/api/upload/image`;

  const res = await fetch(path, {
    method: 'POST',
    headers,
    body: fd,
  });

  let json = {};
  try {
    json = await res.json();
  } catch {
    /* empty */
  }

  if (!res.ok) {
    const msg = json?.msg || json?.message || `HTTP ${res.status}`;
    throw new Error(msg || '上传失败');
  }

  const code = json.code;
  const n = Number(code);
  const codeOk =
    code === undefined ||
    code === 0 ||
    code === 200 ||
    code === 20000 ||
    n === 0 ||
    n === 200 ||
    n === 20000 ||
    code === '0' ||
    code === '200';
  if (!codeOk) {
    throw new Error(json.msg || json.message || '上传失败');
  }

  const data = json.data !== undefined && json.data !== null ? json.data : json;
  const url = typeof data?.url === 'string' ? data.url.trim() : '';
  if (!url) {
    throw new Error('服务端未返回图片地址');
  }
  return { url };
}
