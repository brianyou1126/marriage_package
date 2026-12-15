# marriage_package 💍

결혼예배 모바일 청첩장 (한 페이지, 별도 설치 없이 동작)

## 고치는 법
`index.html` 아래쪽 `const WEDDING = { ... }` 안의 값만 바꾸면 됩니다.
- 신랑·신부·혼주 이름, 계좌번호
- 예식 일시 `date`, 장소 `place`, 오시는 길 `ways`
- 말씀 `verse`, 초대 글 `invite`, 예배 순서 `order`, 안내 `notices`

## 사진 넣는 법
`images/` 폴더에 아래 이름으로 올리면 자동으로 보입니다.
- `cover.jpg` : 메인 사진
- `1.jpg` ~ `9.jpg` : 갤러리 (장수는 `photos` 값으로 조절)
- `og.jpg` : 카카오톡 공유 미리보기 이미지

## 배포 (GitHub Pages)
Settings → Pages → Branch `main` / `(root)` 저장 →
`https://brianyou1126.github.io/marriage_package/` 에서 열립니다.
