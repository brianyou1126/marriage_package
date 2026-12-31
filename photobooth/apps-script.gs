/**
 * 혜린 네컷 2027 — 구글 드라이브 저장용 Apps Script
 *
 * 설치 방법 (README.md 에 그림 없이 순서대로 적어 두었어요)
 *  1. https://script.google.com → 새 프로젝트 → 이 코드를 통째로 붙여넣기 → 저장
 *  2. 오른쪽 위 [배포] → [새 배포] → 유형: 웹 앱
 *     - 다음 사용자 인증 정보로 실행: 나
 *     - 액세스 권한이 있는 사용자: 모든 사용자
 *  3. 권한 허용 후 나오는 "웹 앱 URL"(…/exec)을 패드의 운영자 설정에 붙여넣기
 *
 * 사진·영상은 내 드라이브의 「혜린 네컷 2027」 폴더에 저장돼요.
 * 파일 이름은 무작위 아이디라서, QR을 받은 사람만 자기 사진을 열 수 있어요.
 */
const FOLDER_NAME = '혜린 네컷 2027';
const MAX_BYTES = 40 * 1024 * 1024; // 40MB
const ID_RE = /^[a-z2-9]{20}$/;

function folder_() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function names_(id, kind) {
  return kind === 'photo' ? [id + '_photo.jpg'] : [id + '_video.mp4', id + '_video.webm'];
}

// 패드 → 업로드
function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    if (!ID_RE.test(b.id || '')) return out_({ ok: false, error: 'bad id' });
    const kind = b.kind === 'video' ? 'video' : 'photo';
    const mime = kind === 'photo' ? 'image/jpeg' : (String(b.mime).indexOf('mp4') >= 0 ? 'video/mp4' : 'video/webm');
    const bytes = Utilities.base64Decode(b.data || '');
    if (!bytes.length || bytes.length > MAX_BYTES) return out_({ ok: false, error: 'bad size' });
    const name = b.id + '_' + kind + '.' + (mime === 'image/jpeg' ? 'jpg' : mime === 'video/mp4' ? 'mp4' : 'webm');
    const f = folder_();
    const old = f.getFilesByName(name);
    while (old.hasNext()) old.next().setTrashed(true);
    f.createFile(Utilities.newBlob(bytes, mime, name));
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  }
}

// 휴대폰 → 받기
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.ping) return out_({ ok: true, folder: FOLDER_NAME });
  if (!ID_RE.test(p.id || '')) return out_({ ok: false, error: 'bad id' });
  const kind = p.kind === 'video' ? 'video' : 'photo';
  const f = folder_();
  const list = names_(p.id, kind);
  for (let i = 0; i < list.length; i++) {
    const it = f.getFilesByName(list[i]);
    if (it.hasNext()) {
      const blob = it.next().getBlob();
      return out_({ ok: true, mime: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) });
    }
  }
  return out_({ ok: false, wait: true });
}
