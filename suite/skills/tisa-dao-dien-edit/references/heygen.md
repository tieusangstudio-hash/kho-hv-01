# Video gốc tạo bằng HeyGen

Dùng khi người dùng chọn **"Video gốc: tạo bằng HeyGen"**. HeyGen tốn credit nên **duyệt kịch bản và cấu hình TRƯỚC khi tạo**. Để nhanh, đề xuất gộp **một lần duyệt**: kịch bản đọc + cấu hình HeyGen + cách dựng (graphic gắn theo câu, không theo giây). Video HeyGen về thì dựng luôn, chỉ hỏi lại khi lời đọc lệch kịch bản.

> Thông tin dưới đây em đối chiếu tài liệu chính thức của HeyGen ngày **09/12/2026**. HeyGen đổi nhanh: trước khi bấm tạo, nhìn lại màn hình HeyGen. Tên nút có thể khác chút; giá credit **không ghi ở đây**, xem trong tài khoản.

> **Từ 01/01/2027** API HeyGen không ghi đời avatar thì tự dùng Avatar 6 (trước đó là Avatar IV). Script ghi rõ đời khi làm từ avatar; làm thẳng từ tấm hình (`--anh`) mà không ghi `--doi` thì để HeyGen tự chọn.

---

## 0. LUẬT AVATAR: làm đúng cái người dùng chọn (đọc trước mọi việc HeyGen)

Lỗi đã gặp thật: học viên dặn "lấy tấm hình số 1 làm avatar", cộng sự trả lời "em biết rồi" nhưng lại làm bằng **avatar video**, hoặc lấy **một tấm hình khác**. Lý do: khi quay clip để nhân bản, HeyGen tự lập thêm một look **HÌNH trùng tên** với look **VIDEO** trong cùng nhân vật. Chọn theo tên là lấy nhầm.

1. **Lời người dùng nói sau cùng là cao nhất.** Cao hơn mặc định, cao hơn mẫu và hồ sơ đã lưu, cao hơn ý kiến của em. Em thấy cách khác đẹp hơn thì nói **một câu** rồi vẫn làm theo ý người dùng.
2. **Hiểu đúng chữ người dùng nói:**
   | Người dùng nói | Nghĩa là | Loại trên HeyGen |
   |---|---|---|
   | hình, tấm hình, ảnh, photo, look hình | tạo từ một tấm ảnh | `photo_avatar`, hoặc làm thẳng từ tệp ảnh |
   | video, clip, bản quay, Digital Twin | nhân bản từ clip quay | `digital_twin` |
   | người mẫu, avatar có sẵn | người của HeyGen | `studio_avatar` |

   "Avatar nhân bản", "nhân bản từ tấm hình số 1" mà có chữ **hình** thì là HÌNH, không phải Digital Twin.
3. **"Tấm hình số 1" là số nào?** Người dùng vừa gửi hình trong chat: số 1 là hình đầu tiên trong lần gửi gần nhất. Em vừa gửi bảng chọn: số 1 là số in trên bảng đó. Chưa có cả hai: **gửi bảng chọn có ảnh thật rồi hỏi số mấy**, không đoán. Không bao giờ chọn theo tên khi có hai avatar trùng tên.
   - Người dùng nói "hình số 1 **của Lan**": số đó đếm trong nhân vật Lan. Trên bảng, dưới mỗi ảnh có dòng "Hình thứ 1/2 của Lan". Thứ tự HeyGen trả về có thể khác thứ tự trên màn hình HeyGen, nên vẫn gửi bảng và hỏi gọn một câu: "Hình số 1 của Lan là **ô số 3** này phải không ạ?" Có hai nhân vật tên gần giống ("Lan" và "Lan mới") thì nêu đủ cả hai tên kèm số ô để người dùng chọn, không hỏi gài một ô.
   - Trên tấm hình có chữ hoặc số khác với số người dùng nói (tấm gửi đầu tiên lại in "Hình 2"): hỏi lại một câu trước khi tạo.
4. **Cho nhìn trước khi tạo.** Trong bản đề xuất gửi kèm ảnh avatar sẽ dùng và câu: "Em dùng **đúng tấm hình số 1** này để tạo video". Trả lời "em biết rồi" mà không gửi ảnh là chưa đạt.
   - Người dùng **đã duyệt sẵn** ("chị duyệt luôn, làm đi") thì được tạo ngay, không chờ thêm, khi tấm hình chỉ hiểu được một cách: hình vừa gửi trong chat, số trên bảng em đã gửi, hoặc tài khoản chỉ có một tấm. Vẫn chạy thử, tự mở ảnh xem, gửi kèm ảnh khi báo. Còn hiểu được hai cách thì hỏi, vì tạo nhầm là mất credit.
5. **Không tự thay.** Hình lỗi, thiếu giọng, avatar chưa xong, đời avatar không hỗ trợ: **dừng, nói đúng lý do**, đưa 1 đến 2 cách và chờ người dùng chọn. Cấm lặng lẽ chuyển sang avatar video, avatar cũ, avatar có sẵn, hay lấy video HeyGen làm lần trước ra dùng lại.
6. **HÌNH vẫn dùng được giọng nhân bản** của người dùng. Thiếu giọng thì hỏi giọng, không đổi avatar.
7. **Xem lại khi video về.** Mở ảnh đối chiếu (bên trái đã chọn, bên phải video về). Khác người, khác trang phục, khác bối cảnh thì báo ngay, không dựng tiếp, không tự tạo lại (tốn credit).

---

## 1. Hỏi gom một lần (câu 1 phải do người dùng chọn, các câu sau có sẵn đề xuất)

Máy có kết nối HeyGen thì **gửi bảng chọn có ảnh đánh số trước** (mục 5, Cách 2), rồi mới hỏi. Người dùng đã nói rõ avatar thì không hỏi lại câu 1, chỉ nhắc lại đúng lựa chọn đó.

> Anh/chị trả lời giúp em 6 ý (câu 2 đến 6 gõ "mặc định" là em dùng phần ✅):
>
> **1. Avatar dùng cái nào?** (em làm đúng cái anh/chị chọn)
> a) **Tấm hình**: gửi hình vào đây, hoặc gõ số trong bảng (vd "hình số 1") · b) **Bản nhân bản từ video quay** (Digital Twin): gõ số trong bảng · c) Avatar có sẵn của HeyGen: gõ tên
>
> **2. Kịch bản:** a) Anh/chị có sẵn, dán vào đây · b) ✅ Em viết từ ý chính anh/chị đưa (30–60 giây, câu ngắn, dễ đọc)
>
> **3. Giọng đọc:**
> a) ✅ **Giọng nhân bản của chính anh/chị** (dùng được cho cả tấm hình lẫn bản video)
> b) Giọng tiếng Việt có sẵn trên HeyGen: **Lan** (nữ, ấm, thân thiện) · **Trang** (nữ, tươi sáng) · **Minh** (nam, tươi, năng lượng) · **Quang** (nam, trầm, chắc)
> c) **Tự gửi file giọng đọc** (ghi âm, hoặc giọng AI khác). HeyGen chỉ nhép môi theo file, giữ nguyên giọng.
>
> **4. Tốc độ nói:** ✅ 1.05 (video ngắn TikTok/Reels) · 1.0 (giải thích kỹ) · 0.95 (BĐS, sang trọng)
>
> **5. Phiên bản avatar:** ✅ em chọn theo loại avatar (bảng ở mục 2), hoặc anh/chị chỉ định
>
> **6. Khung hình:** ✅ dọc 9:16, 1080p, **tắt phụ đề của HeyGen** (bộ dựng tự làm phụ đề đẹp hơn)

- Người dùng gõ "mặc định" hoặc "ok hết" mà **chưa chọn câu 1**: các câu khác lấy ✅, riêng câu 1 hỏi lại một lần. Tài khoản chỉ có đúng một avatar thì gửi ảnh avatar đó và xin xác nhận.

## 2. Chọn phiên bản avatar ("v3 hay v6")
HeyGen hiện có 4 đời avatar. "V3" là **Avatar III**, "V6" là **Avatar 6**.

| Đời | Hợp nhất với | Điểm mạnh | Lưu ý |
|---|---|---|---|
| **Avatar 6** (mới nhất, ra 17/11/2026) | Digital Twin, người thật | Cử chỉ tự theo nội dung kịch bản, chuyển động tự nhiên nhất, xuất tới **2K**, có bản **Turbo** dựng nhanh hơn | Phải chọn rõ; không phải avatar nào cũng hỗ trợ. Có nút giảm cử chỉ (`less`) cho video nghiêm túc |
| **Avatar V** | Digital Twin, người thật | Ổn định, chất lượng cao; thêm được mô tả cử chỉ | Không dùng cho Photo Avatar và một số avatar có sẵn đời cũ |
| **Avatar IV** | Photo Avatar, nhân vật ảo/hoạt hình | Chỉnh được độ biểu cảm (thấp/vừa/cao); là đời mặc định khi gọi API không ghi | Người thật thì kém tự nhiên hơn V và 6 |
| **Avatar III** | Tiết kiệm, video đơn giản | Rẻ hơn; Digital Twin đời III xuất được 4K | Ít cử chỉ, nhìn "đứng" hơn |

Bảng này chỉ để chọn **đời** cho avatar người dùng đã chọn. **Không dùng bảng này làm lý do đổi HÌNH sang VIDEO.**

**Em đề xuất mặc định:**
- Digital Twin hoặc người thật: **Avatar 6**. Avatar không hỗ trợ đời 6 thì dùng **Avatar V**.
- Photo Avatar (từ ảnh): **Avatar IV**, độ biểu cảm vừa.
- Cần rẻ, làm số lượng nhiều: **Avatar III**.
- Video bán hàng, chia sẻ năng lượng: để cử chỉ mặc định. Video tư vấn tài chính, pháp lý: chọn cử chỉ **ít** (`less`).

## 3. Giọng và cảm xúc
- HeyGen đọc được tiếng Việt bằng nhiều bộ giọng: HeyGen Voice, ElevenLabs (v3, v4, Turbo v2.5), Fish, Cartesia. Giọng nhân bản: quay giọng sạch, không nhạc nền.
- **Tốc độ** chỉnh được từ **0.5 đến 1.5** (mặc định 1.0). Trên 1.15 dễ nghe vội, dưới 0.9 dễ nghe kéo.
- ⚠️ **Đã chỉnh tốc độ trong HeyGen thì bộ dựng KHÔNG tăng tốc thêm** (bỏ qua nguyên tắc 7), tránh tăng 2 lần nghe như máy.
- Muốn giọng có cảm xúc: viết câu ngắn như nói chuyện, dùng dấu chấm, phẩy, chấm hỏi, chấm than để ngắt hơi. ElevenLabs v3/v4 và HeyGen Voice có thanh chỉnh độ biểu cảm/ổn định: biểu cảm cao hơn thì tự nhiên hơn nhưng dễ lệch tông.
- Giọng phẳng thì avatar cũng đứng im. Muốn avatar sinh động, giọng phải có lên xuống.
- Tên riêng, tên thương hiệu đọc sai: viết phiên âm trong kịch bản (vd "Ti-sa bót"), hoặc dùng bảng thuật ngữ (Brand Glossary) của HeyGen.
- Tự gửi file giọng (mục 3c): HeyGen dùng nguyên file, mọi chỉnh tốc độ/giọng của HeyGen bị bỏ qua.

## 4. Cấu hình xuất để bộ dựng làm đẹp được
- **Khung 9:16, 1080p** (Avatar 6 có 2K nếu cần nét hơn).
- **Tắt phụ đề cháy** trên video. Nếu có tùy chọn xuất **file phụ đề .srt** thì xin luôn: bộ dựng dùng `boc_loi.py --srt` cho phụ đề đúng từng chữ.
- **Nền:** nền trơn sạch là đủ. Avatar hỗ trợ tách nền thì xuất **nền trong suốt (WebM)**: bộ dựng thay phông, đặt chữ khổng lồ sau người mà không cần tách chủ thể, đẹp và nhanh hơn.
- Một video avatar một cảnh dài tối đa **30 phút**. Video ngắn thì không lo.

## 5. Hai cách làm

### Cách 1: Học viên tự làm trên web HeyGen (ai cũng làm được)
1. Vào HeyGen → **Create video** → chọn **Avatar video**.
2. Chọn avatar → bấm vào đúng **look** muốn dùng: look HÌNH là ảnh đứng yên, look VIDEO rê chuột vào thì chuyển động. Hai look có thể trùng tên, nhìn kỹ ảnh → chọn khung **9:16 (Portrait)**.
3. Dán kịch bản đã duyệt.
4. Chọn giọng → mở phần chỉnh giọng (Voice settings) → đặt **tốc độ** theo câu 4.
5. Chọn đời avatar (Avatar 6 / V / IV / III) theo bảng mục 2.
6. Tắt phụ đề (captions) → bấm tạo → chờ xong → **tải MP4 1080p** (và file .srt nếu có).
7. Gửi video cho AI (kéo thả vào khung chat hoặc link Drive) → AI dựng theo bản đề xuất đã duyệt.

### Cách 2: AI tạo giúp qua kết nối HeyGen (máy có cài kết nối HeyGen/MCP hoặc khóa API)
- **Chỉ dùng API v3** (`POST /v3/videos`). API v1/v2 đã ngừng hỗ trợ từ 31/10/2026.
- Thông số chính: `engine: {"type": "heygen-avatar-6" | "avatar_v" | "avatar_iv" | "avatar_iii"}` · `aspect_ratio: "9:16"` · `resolution: "1080p"` (hoặc `"2k"` với Avatar 6) · `voice_settings.speed` · `caption: {"file_format": "srt"}` · `output_format: "webm"` khi cần nền trong suốt.
- Trước khi gọi: kiểm avatar hỗ trợ đời nào (`supported_api_engines` của look). Đời không hỗ trợ sẽ bị từ chối.
- **Luôn báo người dùng số phút sẽ tạo và chờ họ đồng ý** trước khi bấm tạo (đã duyệt sẵn thì theo luật 4 mục 0). Không tạo lại lần 2 khi chưa hỏi.

#### Kết nối HeyGen MCP (công cụ có tên `list_avatar_looks`, `create_video_from_avatar`…)
- Liệt kê: `list_avatar_looks` với `ownership: private`, `limit: 50`, lọc `avatarType` = `photo_avatar` (HÌNH) hoặc `digital_twin` (VIDEO) theo chữ người dùng nói. Còn `has_more` thì lấy tiếp bằng `token`. Mặc định chỉ trả 20 cái: không thấy không có nghĩa là không có.
- Đưa cho người dùng xem: lưu kết quả trên thành tệp JSON rồi ghép bảng ảnh đánh số, không cần khóa API: `python SKILL/scripts/heygen_v3.py avatar --tu-tep DU_AN/looks.json --kieu hinh --bang DU_AN/chon-hinh`. Gửi ảnh `.jpg`; người dùng gõ số thì tra id trong `.json`. **Ghi lại số nào là id nào**, không tra theo tên.
- Người dùng gửi hình: tải hình lên kho HeyGen (`create_asset_upload_batch`) rồi dùng `create_video_from_image` (làm thẳng từ hình) hoặc `create_photo_avatar` (lưu thành avatar dùng lại). **Không** dùng `create_digital_twin`, `prepare_avatar_video`.
- Trước khi gọi `create_video_from_avatar`: đọc `get_avatar_look` của id đó, `avatar_type` phải khớp thứ người dùng chọn. Không khớp thì dừng.
- Đã chốt avatar thì không dùng Video Agent (`create_video_agent`), vì công cụ đó tự dựng cảnh theo ý nó.
- Có cả MCP và khóa API: ưu tiên script dưới đây vì script có khóa chống nhầm.

#### Script `scripts/heygen_v3.py`
Khóa trong biến môi trường `HEYGEN_API_KEY` (HeyGen → Settings → API). Thiếu khóa, script in cách lấy khóa và không gọi gì. Chỉ lệnh có `--dong-y` mới tạo thật và tốn credit.
```bash
python SKILL/scripts/heygen_v3.py --thu                       # thử khóa: liệt kê avatar + giọng, không tốn credit
# Bảng chọn: ảnh thật có đánh số, ghi rõ HÌNH / VIDEO. Gửi ảnh .jpg cho người dùng hỏi "dùng số mấy?"
python SKILL/scripts/heygen_v3.py avatar --cua-toi --kieu hinh --bang DU_AN/chon-hinh      # người dùng muốn tấm hình
python SKILL/scripts/heygen_v3.py avatar --cua-toi --bang DU_AN/chon-avatar                # chưa rõ muốn loại nào
python SKILL/scripts/heygen_v3.py giong --tieng vi            # giọng tiếng Việt có sẵn · --cua-toi: giọng nhân bản
# Bước 3 (đề xuất): chỉ in cấu hình + số phút dự kiến, KHÔNG tạo
# và lưu ảnh avatar sẽ dùng ở DU_AN/nguon/avatar-da-chon.jpg để gửi kèm bản đề xuất. Chọn MỘT trong ba cách chỉ avatar:
python SKILL/scripts/heygen_v3.py tao --bang DU_AN/chon-hinh.json --so-chon 1 --giong VOICE_ID --tep-kich-ban DU_AN/kich-ban.txt --toc-do 1.05 --khung doc --ra DU_AN/nguon
python SKILL/scripts/heygen_v3.py tao --anh DU_AN/hinh-1.jpg --giong VOICE_ID --tep-kich-ban DU_AN/kich-ban.txt --toc-do 1.05 --khung doc --ra DU_AN/nguon      # tấm hình người dùng gửi
python SKILL/scripts/heygen_v3.py tao --avatar LOOK_ID --kieu hinh --giong VOICE_ID --tep-kich-ban DU_AN/kich-ban.txt --toc-do 1.05 --khung doc --ra DU_AN/nguon  # đã có id
# Sau khi người dùng gõ DUYỆT: chạy lại ĐÚNG lệnh trên, thêm --dong-y → tạo, chờ xong, tải MP4 + .srt về DU_AN/nguon, ghép ảnh đối chiếu
python SKILL/scripts/heygen_v3.py tao-avatar --anh DU_AN/hinh-1.jpg --ten "Tên - hình 1"    # muốn lưu hình thành avatar dùng lại; được đồng ý thì thêm --dong-y
python SKILL/scripts/heygen_v3.py tai --video-id VIDEO_ID --ra DU_AN/nguon     # mất kết nối giữa chừng thì tải lại bằng lệnh này
```
- **Khóa chống nhầm:** `--kieu` là thứ người dùng chọn (`hinh`, `video`, `co-san`); id không đúng loại là script dừng và liệt kê look đúng loại của cùng nhân vật. Lần `--dong-y` mà avatar khác lần chạy thử cũng dừng. Gặp dòng "SAI AVATAR" hay "KHÁC AVATAR ĐÃ DUYỆT" thì hỏi lại người dùng, **không sửa `--kieu` cho lệnh chạy qua**.
- Người dùng gửi nhiều hình: lưu theo thứ tự gửi `DU_AN/hinh-1.jpg`, `hinh-2.jpg`… rồi mới dùng, để số không lệch.
- Muốn so hai avatar thì mỗi cái một thư mục `--ra` riêng, vì mỗi thư mục chỉ chốt một avatar.
- Không ghi `--doi`: script đọc `supported_api_engines` của look và tự chọn đời tốt nhất (6 → V → IV → III; Photo Avatar ưu tiên IV). Ghi `--doi 6|6-turbo|v|iv|iii` thì script kiểm trước, không hỗ trợ là dừng.
- Mặc định 1080p, mp4, phụ đề **rời** `.srt` (không cháy chữ). `--nen-trong` xuất webm nền trong suốt; `--cu-chi "..."` mô tả cử chỉ (script tự bỏ khi đời avatar không nhận); `--do-phan-giai 2k` chỉ Avatar 6.
- Video về có thêm `heygen-<id>-doi-chieu.jpg`: mở xem trước khi dựng (luật 7 mục 0).
- Video về: `heygen-<id>.mp4` + `heygen-<id>.srt` → `boc_loi.py --srt` để có lời đúng từng chữ, rồi dựng theo đề xuất đã duyệt.
- Link tải của HeyGen có hạn: script tải ngay khi xong. Hết hạn thì chạy lại `tai` để lấy link mới.

## 6. Tạo Digital Twin lần đầu (chỉ khi người dùng muốn nhân bản từ VIDEO)
Người dùng muốn dùng **hình** thì không cần phần này: chỉ cần một tấm ảnh một người, rõ mặt, nhìn thẳng, đủ đầu và vai, sáng đều, JPG hoặc PNG. Hình của người khác thì phải có sự đồng ý của họ.
- Quay **một đoạn liền ≥ 1 phút**, không cắt; tối thiểu 1080p; máy đứng yên (chân máy); mặt rõ suốt clip; ánh sáng đều; tiếng sạch.
- Nói có cảm xúc, tay cử chỉ tự nhiên. Không đi lại, không có người/vật chuyển động phía sau, tránh logo hoặc hoa văn lớn trên áo.
- HeyGen yêu cầu **video xác nhận đồng ý** của chính người trong avatar (đọc mã HeyGen đưa). Không làm avatar của người khác khi chưa có sự đồng ý của họ.
- Nên làm **giọng nhân bản cùng lúc** để avatar và giọng khớp nhau.

## Lỗi hay gặp
| Hiện tượng | Cách xử lý |
|---|---|
| Dặn dùng hình mà ra video, hoặc ra hình khác | Chọn theo tên nên lấy nhầm look trùng tên. Làm lại theo mục 0: bảng chọn có số, `--so-chon` hoặc `--anh`, gửi ảnh cho duyệt. Lỗi do em thì nói rõ, xin phép trước khi tạo lại vì tốn credit |
| Avatar đứng im, cứng | Giọng quá phẳng: đổi giọng có cảm xúc, tăng độ biểu cảm, viết lại câu ngắn hơn |
| Mỗi video một giọng khác | Luôn dùng cùng một giọng (voice ID) đã lưu trong hồ sơ. Mã đã lưu không còn trong danh sách giọng thì nói rõ giọng sẽ dùng thay trong bản đề xuất |
| Đọc sai tên riêng, số | Viết phiên âm / số bằng chữ trong kịch bản; dùng Brand Glossary |
| Video về bị mờ | Kiểm lại đã chọn 1080p (gói miễn phí có thể giới hạn 720p) |
| Không chọn được Avatar 6/V | Avatar đó chưa hỗ trợ, hoặc gói tài khoản chưa có; dùng đời thấp hơn |

**Lưu lại sau lần đầu** (vào `presets/` hoặc hồ sơ thương hiệu): avatar (**id + HÌNH hay VIDEO + ảnh**, không chỉ ghi tên), giọng, tốc độ, đời avatar, nền. Lần sau dùng lại và nhắc một dòng "Em dùng avatar lần trước: …" kèm ảnh. Người dùng nhắc tới hình khác, avatar mới, "đổi avatar" thì **bỏ avatar đã lưu, dùng cái mới**, rồi lưu lại cái mới.

*Nguồn đối chiếu (09/12/2026, phần HÌNH và avatar trùng tên 30/12/2026): tài liệu HeyGen cho nhà phát triển (Voice in avatar videos, Generate avatar video, Photo to Avatar, Image to Video, Upload assets, Endpoint version comparison, Avatar 6), trung tâm trợ giúp HeyGen (Avatar & Voice FAQ, Using Voices in the AI Studio), và danh sách giọng tiếng Việt lấy trực tiếp từ HeyGen.*
