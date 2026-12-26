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

## 방명록 (구글폼) 연결하기
1. Google Forms에서 새 폼 만들기 → 질문: `이름`(단답형), `축복의 메시지`(장문형)
2. 오른쪽 위 **보내기 → 🔗 링크** 복사 (긴 주소 `docs.google.com/forms/.../viewform` 권장 — 청첩장 안에서 바로 열려요. 짧은 `forms.gle` 주소는 새 창으로 열려요)
3. `index.html`의 `guestbookForm: ""` 따옴표 안에 붙여넣기
4. (선택) 메시지를 손님도 보게 하려면: 폼 **응답 → 스프레드시트에 연결** → 시트에서 **파일 → 공유 → 웹에 게시** 주소를 `guestbookView`에 넣기
   - 비워 두면 '메시지 보기' 버튼은 숨겨지고, 메시지는 우리 둘만 시트에서 봐요.

## 그 밖에 채울 것
- `phone`, `fatherPhone`, `motherPhone`: 연락하기 버튼 (비우면 숨김)
- `place.phone`, `place.lat`, `place.lng`: 교회 전화, 티맵·카카오내비 목적지 좌표
- `music/bgm.mp3`: 파일을 올리면 오른쪽 위에 음악 버튼이 생겨요 (처음엔 꺼짐)
- 사진: `images/1.jpg ~ 15.jpg` (`photos` 숫자로 장수 조절, 9장 넘으면 '더 보기')
