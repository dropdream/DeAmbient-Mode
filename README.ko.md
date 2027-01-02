# DeAmbient Mode

**Samsung이 더 이상 제공하지 않는 앰비언트 모드를 대신하는 오픈 소스 앱으로, The Frame과 그 밖의 Tizen TV에서 사용할 수 있습니다.**

[English](README.md#english) · [Español](README.md#español) · [Italiano](README.it.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md)

*이 번역은 Claude가 작성했습니다. 커뮤니티의 검수를 환영합니다(풀 리퀘스트 또는 이슈).*

![Version](https://img.shields.io/badge/version-1.12.1-blue) ![Tizen](https://img.shields.io/badge/Tizen-5.5%20%7C%206.5-1428a0) ![License: MIT](https://img.shields.io/badge/license-MIT-green)

![Samsung The Frame에서 실행 중인 DeAmbient Mode](docs/screenshots/home.jpg)

| | |
|---|---|
| ![갤러리 월: 흰색 매트를 두른 내 사진 액자](docs/screenshots/frames-gallery.jpg) | ![크림색 매트를 두른 액자 작품 한 점](docs/screenshots/frames-single.jpg) |
| ![석고 벽의 액자 모드: 한쪽에는 시계와 날씨, 다른 쪽에는 내 팀](docs/screenshots/frames-wall.jpg) | ![◀ 패널: 실시간 미리보기로 벽 선택](docs/screenshots/panel-wall.jpg) |
| ![검은색 매트를 두른 내 동영상 액자](docs/screenshots/frames-video.jpg) | ![아트 갤러리: National Gallery of Art](docs/screenshots/gallery-art.jpg) |
| ![우주 갤러리: NASA](docs/screenshots/gallery-space.jpg) | ![도자기 시계](docs/screenshots/clock-porcelain.jpg) |
| ![예보 시계](docs/screenshots/clock-forecast.jpg) | ![링 시계](docs/screenshots/clock-ring.jpg) |
| ![어두운 입체 시계](docs/screenshots/clock-soft-dark.jpg) | ![크로노그래프 시계](docs/screenshots/clock-chronograph.jpg) |
| ![사이드 메뉴](docs/screenshots/menu.jpg) | ![그룹별 앰비언트: 풍경, 움직이는 배경, 아트, 우주, 내 앰비언트](docs/screenshots/menu-ambiences.jpg) |
| ![3일 예보가 있는 날씨 카드](docs/screenshots/weather-card.jpg) | ![5일 예보가 있는 가로형 날씨](docs/screenshots/weather-bar.jpg) |
| ![5일 예보가 있는 날씨 세로 배치](docs/screenshots/weather-column.jpg) | ![실시간 미리보기가 있는 날씨 레이아웃 메뉴](docs/screenshots/menu-weather-layout.jpg) |
| ![아트 그룹](docs/screenshots/menu-art.jpg) | ![앰비언트 만들기: USB 메모리에서 사진과 동영상 선택](docs/screenshots/menu-create.jpg) |
| ![앰비언트 만들기: 전체 화면, 액자 또는 갤러리 월](docs/screenshots/menu-frame-style.jpg) | ![실시간 미리보기가 있는 시계 스타일 메뉴](docs/screenshots/menu-clock-styles.jpg) |
| ![음악 메뉴: 라디오 검색과 방송국](docs/screenshots/menu-music.jpg) | ![어둡게 하기 메뉴: 야간 시간대와 밝기 단계, 대기 시 어둡게 하기](docs/screenshots/menu-dimming.jpg) |
| ![언어 메뉴: 8개 언어를 각 언어로 표시](docs/screenshots/menu-language.jpg) | ![앰비언트마다 썸네일이 있고, 이동하면 배경이 미리 표시됨](docs/screenshots/menu-ambience-thumbs.jpg) |
| ![아트 갤러리용 ◀ 패널: 액자, 매트, 벽, 프레임, 전환 간격, 작품 정보](docs/screenshots/panel-art.jpg) | ![◀ 패널: 실시간 미리보기로 프레임 선택](docs/screenshots/panel-frame.jpg) |
| ![내 사진용 ◀ 패널: 매트, 벽, 프레임, 순서, 전환 간격](docs/screenshots/panel-photos.jpg) | ![정보: 버전, 크레딧, 새 버전 알림](docs/screenshots/menu-about.jpg) |
| ![내 팀 메뉴: 최대 세 팀](docs/screenshots/menu-teams.jpg) | ![콘텐츠 다운로드: 인덱스의 컬렉션 목록](docs/screenshots/menu-download.jpg) |

---

DeAmbient Mode는 일반 TV 앱(아트 모드를 사용하지 않음)으로, 화면을 차분한 앰비언트 디스플레이로 바꿔 줍니다. 반복 재생되는 자연 영상, 시계, 날짜, 날씨, 그리고 원하면 배경 음악까지 보여 줍니다. 모든 조작은 TV 리모컨으로 합니다.

**현재 버전: 1.12.1** · 1.12.1 버전은 Samsung The Frame 43인치(QN43LS03TA, 2020년형, Tizen 5.5)에서 테스트했습니다.

## 1.12.1의 새 기능

- **앨범 편집**: *내 앰비언트*에서 OK는 앨범을 표시하고 ▶는 *앨범 편집*을 엽니다. *앨범 사진*(OK로 빼거나 되돌리며, 메뉴 뒤에 크게 보입니다), *사진 추가*, TV 키보드로 *이름 변경*, *앨범 삭제*(OK 한 번 더). USB 폴더로 만든 앰비언트도 같은 방식으로 편집합니다.
- **모든 앨범에 섬네일**: 첫 번째 사진입니다. 기존 앨범에도 아무것도 하지 않아도 차례로 생깁니다. USB 메모리가 없으면 섬네일이 흐리게 보이고 이유가 표시됩니다.
- **보고 있는 사진 바로 빼기**: 앨범이 화면에 있을 때 ◀ 패널에 *이 사진 빼기*(OK 한 번 더)와 *앨범 편집*이 있습니다. 파일은 절대 삭제되지 않습니다.
- **순환 컬렉션 갱신을 더 부드럽게**: 사진을 단계별로 줄이고, 백그라운드 갱신 때는 사진 사이에 잠시 쉽니다. 선택 사항인 진단은 같은 경고를 반복하지 않습니다.
- **열리지 않던 작품**: 컬렉션을 다시 다운로드해서 앰비언트의 작품이 사라진 경우, 앱이 시작할 때 다시 찾아 줍니다. 다운로드한 항목을 삭제해도 즐겨찾기와 앰비언트에서 쓰는 작품은 남고, 몇 개인지 알려 줍니다. 앨범에 있는 작품 하나를 삭제할 때는 먼저 알려 주고 앨범에서도 뺍니다.
- **몇 시간이고 라디오**: 라디오를 몇 시간 틀어 두면 TV의 메모리가 점점 부족해져 멈출 수 있었습니다. 이제는 오디오의 한 조각을 디코딩할 수 없으면 건너뛰고 라디오가 계속 재생됩니다. TV가 멈춘 뒤 라디오가 이유 없이 다시 연결되지도 않습니다.
- **액자 모드가 메모리에 두는 레이어 감소**.

## 1.12.0의 새 기능

- **The Frame 같은 액자 모드**: 이제 작품이 배경이 되어 움직이지 않습니다. 시계, 날씨, 내 팀, 작품 크레딧은 작품 앞에 표시되며 작품 모양에 따라 양옆이나 아래 띠에 배치되고, 글자색은 매트에 맞춰집니다. 숨기거나 메뉴를 열어도 그림은 움직이지 않습니다. 기존 액자 앰비언트에도 이 스타일이 적용됩니다.
- **벽**: ◀ 패널의 *벽*에서 액자를 석고, 콘크리트, 칠한 벽돌, 나무, 리넨, 벽지, 어두운 단색 벽에 걸 수 있습니다(*없음*은 매트가 화면을 채웁니다). 갤러리 월에서도 쓸 수 있습니다.
- **OK로 모두 숨기기**: 모든 모드에서 위젯과 크레딧을 숨깁니다. 리모컨을 10분 동안 쓰지 않으면 자동으로도 숨겨집니다(*시계 및 날씨 → 미사용 시 숨기기*: 5~60분 또는 끄기). 아무 키나 누르면 다시 나타납니다.
- **사진과 동영상 위에서도 잘 읽힘**: 위젯이 반투명한 어두운 카드 위에 표시됩니다.
- **새 사이드 메뉴**: 떠 있는 카드, 선택한 줄은 밝게 강조, ◀ 패널 위쪽에는 작품 제목과 작가가 표시됩니다.

## 1.11.0의 새 기능

- **컬렉션 색인**: 컬렉션이 많은 사이트는 *색인*을 공개할 수 있습니다(형식은 [docs/coleccion.md](docs/coleccion.md)). **분위기 → 콘텐츠 다운로드**에 색인 주소를 입력하면 TV에 컬렉션 목록(이름, 작품 수, 가로/세로)이 나타나고, 하나를 고르면 가져옵니다. 지금도 Wallside의 색인(퍼블릭 도메인 미술관 작품 컬렉션 28개)과 함께 동작합니다.
- **온라인 컬렉션용 순환 캐시**: 컬렉션 전체(약 24MB)를 저장하는 대신 매일 교체되는 작품 12점(6·12·24점 중 선택)만 저장합니다. 새 작품이 가장 오래된 작품을 대체하며, 즐겨찾기·앨범의 작품·화면에 나온 작품은 삭제되지 않습니다. 12점은 약 8MB이고, TV가 비워 두는 50MB는 건드리지 않으며, 네트워크가 없어도 눈에 띄는 일은 없습니다(저장된 작품은 그대로). 주소 옵션: *지금 교체*, *저장할 작품 수*, *순환 중지*. ◀ 패널에서는 작품이 곧 교체된다고 알려 주고 유지(★)할 수 있습니다. 컬렉션 전체를 이미 저장해 두었다면 순환 캐시를 고를 때 확인을 요청하고 삭제될 작품 수를 알려 줍니다.
- **긴 제목**: 제목은 120자까지 지원합니다(이전에는 80자에서 잘림). 화면에서는 "…"로 줄여 표시합니다. *내 사진*은 전체 화면 슬라이드쇼를 다시 시작하지 않고 교체를 반영합니다(액자와 갤러리는 교체가 끝난 뒤 한 번만 다시 구성됩니다).

## 1.10.0의 새 기능

- **콘텐츠 다운로드**: **앰비언트 → 콘텐츠 다운로드**에서 웹 주소를 입력하면(화면 키보드 또는 USB/블루투스 키보드 사용) TV가 사진(JPG, PNG, WebP), 애니메이션(움직이는 WebP 또는 [Lottie](https://lottiefiles.com)), MP4 동영상(H.264), 또는 **컬렉션** 전체(작은 JSON 파일이며, [docs/coleccion.md](docs/coleccion.md) 참고)를 다운로드합니다. 추천 출처는 GitHub/jsDelivr, Internet Archive, Cloudflare R2이지만, 직접 연결되는 `https` 링크라면 무엇이든 사용할 수 있습니다. Google Drive와 Dropbox의 공유 링크는 앱이 변환해 줍니다(Drive는 큰 파일에서 실패합니다).
- **안전하고 취소도 가능**: 파일별·전체 진행 막대와 *다운로드 취소*가 있으며, 파일은 저장하기 전에 실제 내용으로 검사합니다. HTML이나 코드가 아닌지, 크기, TV의 여유 공간(들어가지 않으면 시작하지 않음), 그리고 TV가 해당 동영상을 재생할 수 있는지를 확인합니다. 입력한 주소는 기억되며, 다운로드한 항목은 모두 메뉴에서 삭제할 수 있습니다.
- **각각 알맞은 위치로**: 사진은 *아트 → 내 사진*, 애니메이션은 *움직이는 배경*, 동영상은 *앰비언트 → 내 동영상*에 들어가며, 작가와 라이선스가 화면에 표시됩니다.
- **즐겨찾기 사진과 앨범**: *내 앰비언트 → 사진 관리*에서 즐겨찾기를 표시하고, USB 메모리의 사진과 다운로드한 사진을 섞은 **앨범**을 만들 수 있습니다(USB 사진은 USB 메모리를 꽂았을 때만 표시됩니다). 앨범은 다른 앰비언트와 똑같이 전체 화면, 액자, 갤러리 월, 무작위 순서, 전환 간격, ◀ 패널을 지원합니다.
- **내 팀**: *메뉴 → 내 팀*에서 최대 3개 팀(축구, NBA, NFL, MLB, NHL)을 고르면 화면에 다음 경기(엠블럼, 상대 팀, 대회, TV 시간대 기준의 날짜와 시각), 경기 중 실시간 점수, 경기 후 최종 결과를 보여 주는 카드가 나타납니다. 데이터는 ESPN(비공식 공개 API, 키 불필요, 예고 없이 바뀔 수 있으며 실패하면 카드가 숨겨집니다)에서 가져옵니다.
- **더 가벼워진 다운로드 사진**: 다운로드한 사진은 화면 크기에 맞게 줄여서 저장됩니다(몇 MB인 미술관 작품이 수백 KB가 되며, 눈에 보이는 손실은 없습니다). 컬렉션의 사진은 크레딧에 소장처가 표시됩니다(*작가 · 소장처 · X 제공*, 예: *Rembrandt · Rijksmuseum · Wallside 제공*).
- **◀ 패널이 일부 TV에서 화면을 줄이지 않습니다**(@raby 님 감사합니다, [#11](https://github.com/dropdream/DeAmbient-Mode/pull/11)). `tools/check-width.js`로 확인합니다([#12](https://github.com/dropdream/DeAmbient-Mode/pull/12)).

## 1.9.0의 새 기능

- **◀를 누르면 오른쪽에 패널이 열립니다.** 지금 화면에 나오는 항목의 설정을 바꿀 수 있습니다. 매트 색상과 두께, 프레임, 표시 방식, 내 사진의 순서와 전환 간격, 작품 정보를 실시간 미리보기와 함께 조정합니다(뒤로 버튼은 취소, OK는 저장). 아트 갤러리도 이제 갤러리별로 매트를 두른 **액자** 형태로 볼 수 있습니다.
- **8개 언어 지원**: 기존 스페인어와 영어에 이탈리아어, 프랑스어, 독일어, 일본어, 한국어, 중국어가 추가되었으며, 앱은 TV에 설정된 언어로 시작합니다.
- **더 차분해진 메뉴**: 앰비언트마다 썸네일과 배경 미리보기가 표시되고, 잘리는 항목이 없으며, 안전 여백을 적용했고, 크레딧이 담긴 *정보* 화면이 생겼습니다.
- **내 사진**: 무작위 순서와 전환 간격(15초~30분)을 지원합니다. **즐겨찾기 라디오 방송국**도 추가되었습니다. 밤에 표시되는 밝기 안내 메시지가 더 알기 쉬워졌습니다.
- **새 버전 알림**(하루에 한 번이며, 아무것도 다운로드하지 않습니다). 1.8.2부터는 음악이 재생되어도 동영상 배경이 멈추지 않으며, Samsung 화면 보호기도 꺼진 상태로 유지됩니다.

## 기능

- **8개 언어**: Español, English, Italiano, Français, Deutsch, 日本語, 한국어, 简体中文. 앱은 TV의 언어로 시작하며(이 중에 없으면 영어), 메뉴에서 바꿀 수 있습니다. 일본어, 한국어, 중국어는 TV에 내장된 글꼴을 사용하며, TV에 해당 글꼴이 없으면 언어 목록에서 숨겨집니다.
  이탈리아어 번역은 [konqueror81](https://github.com/konqueror81)이 작성했습니다. 프랑스어, 독일어, 일본어, 한국어, 중국어는 Claude가 번역했으며 **원어민의 검수가 필요합니다**. 해당 언어를 사용하시는 분이 어색한 표현을 발견하시면 `ambiente/js/i18n.js`에 대한 이슈나 풀 리퀘스트로 알려 주세요.
- **앰비언트**: 반복 재생되는 영상 16종(자연: 정글 폭포, 안개 낀 폭포, 아이슬란드, 구름 낀 숲, 안개 속 나무, 잔잔한 바다, 구름 낀 하늘, 선(禪) 노을, 은하, 별먼지. 움직이는 배경: 육각형 보케, 보케 조명, 황금빛 보케, 입자 물결, 컬러 플로우. 그리고 크리스마스)이 있으며, 각 영상의 출처가 화면에 표시됩니다. 여기에 움직이는 *오로라* 배경과 검은 화면 *미니멀*이 있습니다.
  영상은 앱에 들어 있지 않습니다. TV가 처음 인터넷에 연결될 때 영상을 내려받으며(그동안에는 스트리밍으로 재생), 덕분에 패키지 크기가 약 1MB에 불과해 오래된 TV에도 설치할 수 있습니다. 앰비언트 목록은 이 저장소에서 갱신되므로, 새 앰비언트는 앱을 다시 설치하지 않아도 나타납니다. 저장 공간이 부족한 TV에서는 메뉴의 **앰비언트 → 동영상을 TV에 저장**을 끄세요. 동영상을 항상 스트리밍으로 재생하며 저장된 사본은 삭제됩니다(약 170MB).
- **아트 및 우주 갤러리**(API 키 불필요, 퍼블릭 도메인): 작품 전체를 흐린 배경 위에 표시하고, 제목, 작가, 연도, 출처를 화면에 보여 줍니다.
  - [National Gallery of Art](https://www.nga.gov/open-access-images.html)(워싱턴): 풍경, 인상주의, 바다와 강, 정물과 꽃, 도시와 건축.
  - [Cleveland Museum of Art](https://www.clevelandart.org/open-access): 호쿠사이 목판화, 주요 회화.
  - [NASA Image Library](https://images.nasa.gov): 성운, 은하, 우주에서 본 지구.
  - ◀를 누르면 각 작품을 흐린 배경 위에 **전체**로 보거나, 매트(색상, 두께, 프레임은 원하는 대로)를 두른 **액자**로 볼 수 있으며, 제목, 작가, 연도, 출처, 라이선스를 큰 글씨로 확인할 수 있습니다.
- **내 사진과 동영상**: USB 메모리의 아무 폴더로나 앰비언트를 만들 수 있으며, 표시할 사진과 동영상, 그리고 표시 방식을 직접 고릅니다.
  - *전체 화면*: 슬라이드쇼입니다(사진은 천천히 확대되며 1분에 한 장씩, 동영상은 끝까지 재생).
  - *액자*: 작품을 한 번에 한 점씩 가운데에 고정해 배경으로 보여 줍니다. 매트는 6가지 색이고 원하면 벽과 프레임도 고를 수 있으며, 위젯은 앞에 표시됩니다.
  - *갤러리 월*: 액자 작품을 최대 3점까지 걸어 두고 한 점씩 차례로 바꿉니다(동시에 재생되는 동영상은 최대 1개이므로 성능이 낮은 TV에서도 부드럽게 동작합니다).
  *갤러리 월*의 액자는 시계를 피해 화면의 빈 영역에 놓입니다. 표시 방식, 매트, **순서**(순서대로 또는 무작위: 앱을 시작할 때마다, 그리고 한 바퀴를 다 돌 때마다 다시 섞습니다), **전환 간격**(15초, 30초, 1분, 2분, 5분, 10분, 30분. 동영상은 끝까지 재생)은 나중에 *앰비언트 → 내 앰비언트*(해당 앰비언트에서 ▶)에서 바꿀 수 있습니다.
- **콘텐츠 다운로드**(**앰비언트 → 콘텐츠 다운로드**): 사진(JPG, PNG, WebP), 움직이는 WebP, [Lottie](https://lottiefiles.com) 애니메이션(캔버스 렌더러, 외부 이미지 없음), MP4 동영상(H.264, 최대 1920×1080), 컬렉션(`docs/coleccion.md`)을 직접 연결되는 모든 `https` 링크에서 받으며, 진행 막대와 *다운로드 취소*를 제공합니다. Google Drive와 Dropbox의 공유 링크를 변환하고, 입력한 주소를 기억하며, 실제 형식, 크기, 여유 공간, TV에서의 동영상 재생 가능 여부를 확인하고, 코드는 절대 저장하지 않습니다. 사진은 *아트 → 내 사진*, 애니메이션은 *움직이는 배경*, 동영상은 *내 동영상*에 들어가며 작가와 라이선스가 화면에 표시됩니다. 삭제는 *콘텐츠 다운로드 → 다운로드한 항목*에서 합니다.
- **즐겨찾기 사진과 앨범**: *내 앰비언트 → 사진 관리*에는 다운로드한 사진과 USB 메모리의 사진이 나열됩니다. OK로 즐겨찾기를 표시하고 ▶로 옵션을 엽니다. *앨범 만들기*는 두 종류를 섞어(즐겨찾기는 미리 선택되어 있습니다) 다른 앰비언트와 똑같이 표시합니다. ▶로 편집합니다.
- **내 팀**(*메뉴 → 내 팀*): 최대 3개 팀(축구, NBA, NFL, MLB, NHL)의 다음 경기를 보여 주는 카드입니다. 엠블럼, 상대 팀, 대회, TV 시간대 기준의 날짜와 시각, 경기 중 실시간 점수와 경기 후 최종 결과가 나옵니다. 시계 반대편 모서리에 놓이고, 날씨·액자·작품 크레딧을 피하며, 어둡게 하기에 맞춰 어두워지고, 시계처럼 천천히 위치가 움직입니다. 데이터는 ESPN에서 가져옵니다(비공식 공개 API, 키 불필요, 실패하면 카드가 숨겨집니다).
- **시계 스타일 12종**: 디지털 24시간, 디지털 12시간, 그리고 아날로그 디자인 10종(도자기, 예보(12시간 날씨 링), 링, 크로노그래프, 부채꼴, 궤도, 숫자, 윤곽선, 밝은 입체, 어두운 입체).
- **시계 맞춤 설정**: 글꼴 7종, 크기 3단계, 화면 위치 5곳, 날짜 형식 3가지(길게, 짧게, 주차 포함)를 지원하며, 날짜, 날씨, 재생 중인 곡을 표시하거나 숨길 수 있습니다. 스타일은 메뉴를 이동하는 동안 실시간으로 미리 볼 수 있습니다.
- **날씨**는 [Open-Meteo](https://open-meteo.com)에서 가져오며(API 키 불필요), 레이아웃은 4가지입니다.
  - *시계 아래*: 현재 날씨를 한 줄로 표시합니다.
  - *카드 · 3일*: 시계 옆에 반투명 카드를 표시합니다.
  - *가로 · 5일*, *세로 · 5일*: 오늘(일출과 일몰 포함)과 이후 5일을 아이콘, 최고/최저 기온, 강수 확률과 함께 표시합니다. 항상 시계의 반대편에 놓입니다.
  화면 키보드로 원하는 도시를 검색할 수 있습니다. 예보는 저장되므로 TV를 켜면 바로 표시됩니다.
- **음악**:
  - 인터넷 라디오: 기본 방송국 12곳(SomaFM, Radio Paradise, Radio Swiss Jazz/Classic, lo-fi 등)과, [Radio Browser](https://www.radio-browser.info)를 이용한 전 세계 방송국 검색을 제공합니다.
  - **즐겨찾기 방송국**: 재생 중인 방송국이나 목록 또는 검색 결과에 있는 방송국을 즐겨찾기로 표시할 수 있습니다(해당 방송국에서 ▶를 누르면 옵션이 나타납니다). 즐겨찾기한 방송국은 *즐겨찾기*에 지정한 순서대로 맨 위에 표시됩니다. TV에 저장되며 계정은 필요하지 않습니다.
  - 내 MP3: USB 메모리의 아무 폴더나 재생합니다(MP3, M4A, AAC, OGG, WAV, FLAC).
  - 앱을 열면 마지막으로 선택한 음악이 다시 재생됩니다.
  - 음악이 재생되어도 동영상 배경이 멈추지 않습니다. 라디오와 USB 음악은 Web Audio로 재생하며, 일반 플레이어가 필요한 방송국은 재생하는 동안 동영상의 정지 화면(천천히 확대)을 보여 줍니다. 또한 앱이 실행 중일 때는 Samsung 화면 보호기가 나타나지 않도록 합니다.
- **밝기와 어둡게 하기**: ▲/▼로 밝기를 조절합니다. 야간 자동 어둡게 하기(기본값 23:00~07:00)와, 리모컨을 30분간 사용하지 않았을 때 어둡게 하기도 지원합니다. 두 기능 모두 메뉴의 **어둡게 하기**에서 설정할 수 있습니다(시간대, 단계, 대기 시간, 대기 시 밝기. 0% = 검은 화면). 밝기 100%인데도 화면이 어두워 보인다면 야간 어둡게 하기 때문입니다. 안내 메시지에 그렇게 표시되며("밝기 100% · 야간 35%"), 100%에서 ▲를 한 번 더 누르면 오늘 밤에는 어둡게 하지 않습니다.
- **더 차분해진 메뉴**: 앰비언트마다 썸네일이 있고, 항목에 머물면 배경이 미리 표시됩니다(뒤로 버튼으로 취소). 모든 언어에서 레이블이 잘리지 않으며, 긴 목록은 위나 아래에 더 있는 항목이 있음을 표시합니다.
- **새 버전 알림**: 하루에 한 번 이 저장소에 게시된 버전을 확인하고, 더 새로운 버전이 있으면 *정보* 화면과 눈에 띄지 않는 메시지로 알려 줍니다(버전당 한 번만). 아무것도 다운로드하거나 실행하지 않으며, 업데이트는 Apps2Samsung 또는 PC에서 직접 합니다.
- **번인 방지**: 시계가 1분마다 몇 픽셀씩 위치를 옮깁니다.

## 리모컨

| 버튼 | 동작 |
|---|---|
| ▶ (오른쪽) | 사이드 메뉴 열기 |
| ◀ (왼쪽) | 오른쪽 패널 열기: 지금 화면에 나오는 항목의 설정과 정보 |
| ▲ / ▼ | 밝기 (밤에 100%에서 ▲를 한 번 더 누르면 오늘 밤에는 어둡게 하지 않음) |
| OK | 위젯과 작품 크레딧 표시 / 숨기기 |
| Play/Pause | 음악 일시정지 또는 재개 |
| CH+ / CH- (또는 ⏭ / ⏮) | 다음 / 이전 방송국 또는 곡 |
| Stop | 음악 끄기 |
| Return (뒤로) | 앱 종료 |

메뉴에서는 ▲/▼로 이동하고, OK 또는 ▶로 들어가거나 선택하며, ◀ 또는 Return으로 뒤로 갑니다(라디오 방송국에서 ▶를 누르면 옵션이 열립니다). 메뉴는 30초 후에 자동으로 닫힙니다.

## TV에 설치하기

PC와 같은 네트워크에 연결된 Samsung Tizen TV, [Node.js](https://nodejs.org) 18 이상, [Tizen Studio](https://developer.tizen.org/development/tizen-studio/download) CLI가 필요합니다. 일반 Tizen 작성자 인증서만 있으면 되며(Samsung 인증서는 필요 없음), [ffmpeg](https://ffmpeg.org)는 선택 사항입니다.

1. **코드 받기**
   ```bash
   git clone https://github.com/dropdream/DeAmbient-Mode.git
   cd DeAmbient-Mode
   ```
   영상은 TV가 직접 내려받습니다. `node tools/download-videos.js`는 PC에서 미리보기를 할 때만 필요합니다.
2. **TV에서 개발자 모드 켜기**: *앱*을 열고 리모컨으로 `1 2 3 4 5`를 입력합니다(일부 모델에서는 앱 화면의 ⚙ 설정 아이콘을 통해). *개발자 모드*를 **켜기**로 바꾸고, PC의 IP 주소를 입력한 뒤 TV를 다시 시작합니다.
3. **인증서와 보안 프로필 만들기**(한 번만 하면 됩니다):
   ```bash
   tizen certificate -a ambiente -p <password> -n DeAmbient -f ambiente -- <folder>
   tizen security-profiles add -n ambiente -a <folder>/ambiente.p12 -p <password>
   ```
   `.p12` 파일과 비밀번호를 잘 보관하세요. 나중에 앱을 업데이트할 때 같은 인증서가 필요합니다.
4. **설치**(Windows):
   ```powershell
   powershell -ExecutionPolicy Bypass -File tools\deploy.ps1 -TvIp 192.168.1.50
   ```
   IP는 `tools/.tv-ip`에 저장해 둘 수도 있습니다. macOS/Linux에서는 같은 단계를 직접 실행하세요: `sdb connect <ip>`, `tizen package -t wgt -s ambiente -- <copy of ambiente/>`, `tizen install -n DeAmbient.wgt -s <ip>:26101`, `tizen run -p AmbFrame01.Ambiente -s <ip>:26101`.

설치가 끝나면 TV의 앱 목록에 **Ambiente**라는 이름으로 나타납니다.

## 사용자 설정

- `ambiente/data/catalogo.js`: 영상 앰비언트(Pixabay 링크, 크레딧, 이름)입니다. TV는 GitHub에서 최신 버전을 가져옵니다.
- `ambiente/js/settings.js`: 기본 도시, 기본 야간 시간대, 사용하지 않을 때의 대기 시간(메뉴에서 변경 가능), 갤러리(NASA나 Cleveland 검색을 직접 추가 가능), 빠른 도시 목록, 라디오 방송국을 설정합니다.
- 메뉴에서 선택한 내용은 모두 TV에 저장됩니다.
- PC에서 미리보기: `node tools/serve.js` → http://localhost:5180 (방향키, Enter, Esc가 리모컨 역할을 합니다).

## 프로젝트 구조

| 경로 | 설명 |
|---|---|
| `ambiente/` | TV 앱(순수 HTML, CSS, JavaScript이며 빌드 과정 없음) |
| `ambiente/js/relojes.js` | 아날로그 시계 디자인(SVG) |
| `ambiente/js/musica.js` | 라디오 및 USB 음악 플레이어 |
| `ambiente/js/audio-web.js` | 라디오와 USB의 MP3/AAC를 Web Audio로 재생하여, `<audio>`가 재생될 때 동영상이 멈추는 TV에서도 배경 동영상이 계속 재생되도록 함 |
| `ambiente/js/fondo-quieto.js` | 방송국에서 일반 `<audio>`가 필요할 때의 대체 수단: 재생하는 동안 동영상을 정지 화면(천천히 확대)으로 대체 |
| `ambiente/js/pantalla.js` | 앱이 화면에 표시되는 동안 Samsung 화면 보호기를 끔(`webapis.appcommon.setScreenSaver`) |
| `ambiente/js/cuadros.js` | 매트를 두른 액자 작품(액자 및 갤러리 월 모드) |
| `ambiente/js/capa.js` | 액자 작품 앞의 위젯 레이어(양옆 또는 아래 띠) |
| `ambiente/js/clima.js` | 날씨 카드, 가로 배치, 세로 배치 |
| `ambiente/js/videos.js` · `ambiente/data/catalogo.js` | TV에서의 영상 다운로드 · 영상 앰비언트 목록 |
| `ambiente/js/descargas.js` · `ambiente/lib/` | 콘텐츠 다운로드: 주소 변환, 실제 형식 확인, 다운로드와 다운로드한 항목 목록 · [lottie-web](https://github.com/airbnb/lottie-web) *light canvas* 빌드(MIT) |
| `ambiente/js/menu.js` | 사이드 메뉴 |
| `ambiente/js/i18n.js` | 8개 언어의 문구 |
| `ambiente/js/novedades.js` | 새 버전 알림(게시된 버전 번호를 읽음) |
| `ambiente/thumbs/` | 메뉴 썸네일(`tools/make-thumbs.js`) |
| `tools/deploy.ps1` | TV에 패키징, 설치, 실행 |
| `tools/download-videos.js` | PC 미리보기용 배경 영상 다운로드 |
| `ambiente/js/galerias.js` · `ambiente/data/nga.js` | 아트 및 우주 갤러리 · National Gallery of Art 선별 목록 |
| `tools/build-galleries.js` | National Gallery of Art 오픈 데이터로 `nga.js` 다시 생성 |
| `tools/serve.js` | 로컬 미리보기 서버 |
| `tools/screenshots.js` | README 스크린샷 다시 생성 |
| `tools/make-thumbs.js` | 메뉴 썸네일 다시 생성 |
| `tools/check-menu.js` | 모든 언어에서 메뉴가 화면에 맞는지 확인 |
| `tools/probar-descargas/` | PC 브라우저(Chromium 69)에서 *콘텐츠 다운로드* 테스트: 실제 파일, 가상 TV, 메뉴 |
| `docs/coleccion.md` · `docs/ejemplos/` | 컬렉션 파일 형식 · 작은 예제 컬렉션 |
| `tools/check-width.js` | ◀ 패널과 메뉴를 열고 닫아도 페이지 너비가 1920px로 유지되는지 확인 |

## 알려진 제한 사항

- TV 아트 모드에 저장한 사진(아트 모드의 "내 사진")은 앱에서 열 수 없으므로 USB 메모리나 *콘텐츠 다운로드*를 사용하세요.
- Spotify, YouTube Music 등의 스트리밍 서비스는 앱 안에서 재생할 수 없습니다.
- TV 브라우저는 Chromium 85(Tizen 6.5), 69(Tizen 5.5) 또는 56(Tizen 4.0)입니다. 최신 CSS/JS 기능은 동작하지 않을 수 있습니다([CONTRIBUTING](CONTRIBUTING.md) 참고).
- 다운로드한 동영상은 H.264 MP4(최대 1920×1080)여야 하며, Google Drive 링크는 큰 파일에서 자주 실패합니다. Lottie 애니메이션은 캔버스에 그려지므로 매우 복잡한 것은 30fps보다 느리게 재생될 수 있습니다.
- 일본어, 한국어, 중국어는 TV에 설치된 글꼴을 사용합니다. TV에 해당 글꼴이 없으면 언어 목록에 나타나지 않습니다.

## 기여하기

포크와 풀 리퀘스트를 환영합니다. 새로운 시계 스타일, 앰비언트, 번역(및 번역 수정), 다른 TV 모델에서의 테스트 결과를 보내 주세요. 자세한 내용은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참고하세요.

## 감사의 말

- [PatrickSt1991](https://github.com/PatrickSt1991): DeAmbient Mode를 Apps2Samsung 커뮤니티 카탈로그에 추가했습니다.
- [konqueror81](https://github.com/konqueror81): 이탈리아어 번역.
- [raby](https://github.com/raby): 코드 기여.

---

## 크레딧

- 제작: **ECEDO** · 2026
- 배경 영상: [Pixabay](https://pixabay.com/videos/)(Pixabay Content License, 별도로 다운로드됨). 제작자: [favorisxp](https://pixabay.com/users/favorisxp-7789641/), [tommyvideo](https://pixabay.com/users/tommyvideo-3092371/), [mario_krimer](https://pixabay.com/users/mario_krimer-34815979/), [amit_artios](https://pixabay.com/users/amit_artios-34265881/), [olenchic](https://pixabay.com/users/olenchic-16658974/), [motionvision](https://pixabay.com/users/motionvision-8194567/). 각 영상의 페이지는 `ambiente/data/catalogo.js`에 나와 있습니다.
- 아트: [National Gallery of Art](https://www.nga.gov/open-access-images.html) 및 [Cleveland Museum of Art](https://www.clevelandart.org/open-access) 오픈 액세스(CC0) · 우주: [NASA Image and Video Library](https://images.nasa.gov)(NASA는 이 프로젝트를 보증하지 않습니다)
- 미술 컬렉션: [Wallside](https://github.com/wallsideapp) (컬렉션 인덱스와 퍼블릭 도메인 미술관 작품)
- 날씨: [Open-Meteo](https://open-meteo.com) · 라디오 디렉터리: [Radio Browser](https://www.radio-browser.info) · 스포츠: [ESPN](https://www.espn.com)(비공식 API)
- 글꼴: Josefin Sans, Cormorant Garamond, Playfair Display, Quicksand, Bebas Neue, Space Mono — SIL Open Font License ([OFL.txt](ambiente/fonts/OFL.txt))

DeAmbient Mode는 독립 프로젝트이며 Samsung과 제휴하거나 Samsung의 보증을 받은 것이 아닙니다. "Samsung", "The Frame", "Tizen"은 각 소유자의 상표입니다.

코드 라이선스: [MIT](LICENSE).
