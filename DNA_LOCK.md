# CHANNEL PROFIT ANALYST — DNA LOCK v0.2

> Trạng thái: MVP đã khóa phạm vi  
> Ngày khóa: 2026-08-18  
> Chủ sản phẩm: Người dùng  
> Vai trò AI coding agent: Đồng hành triển khai, kiểm thử, ghi nhớ dự án; không tự thay đổi mục tiêu sản phẩm

---

## 0. Luật dùng file này

1. Đặt file này ở thư mục gốc của repo và đổi tên thành `DNA_LOCK.md`.
2. Mọi AI coding agent phải đọc toàn bộ file trước khi đề xuất hoặc sửa code.
3. Nếu yêu cầu mới xung đột với file này, agent phải dừng, chỉ rõ xung đột và hỏi chủ sản phẩm.
4. Không sửa `DNA_LOCK.md` âm thầm. Mọi thay đổi phải được chủ sản phẩm đồng ý và tăng phiên bản.
5. Khi thiếu dữ liệu hoặc chưa chắc, agent phải ghi rõ giả định; không được tự bịa yêu cầu.
6. Khi context dài hoặc agent mới tiếp quản, file này là nguồn sự thật cao nhất về mục tiêu và giới hạn MVP.

Thứ tự ưu tiên khi có xung đột:

1. Yêu cầu mới nhất đã được chủ sản phẩm xác nhận rõ ràng.
2. `DNA_LOCK.md`.
3. `DECISIONS.md`.
4. `PROJECT_STATUS.md`.
5. Code hiện tại và phỏng đoán của agent.

---

## 1. DNA sản phẩm

### Tên tạm thời

**Channel Profit Analyst**

### Sứ mệnh một câu

Biến dữ liệu thật từ các kênh Facebook Page, YouTube và TikTok thành những nhận định có bằng chứng, thí nghiệm nhỏ và hành động an toàn để giúp chủ kênh xây kênh bán hàng kiếm tiền.

### Nỗi đau chính

Meta Business Suite, YouTube Studio và TikTok Analytics đã hiển thị nhiều số liệu, nhưng người dùng chưa biết:

- Số liệu nào đáng chú ý và thuật ngữ đó nghĩa là gì.
- Video nào thực sự tốt khi so sánh công bằng theo tuổi bài đăng.
- Đăng vào giờ nào phù hợp với từng kênh và từng nhóm nội dung.
- Một thay đổi là tín hiệu thật hay chỉ là dao động ngẫu nhiên.
- Nên thử điều gì tiếp theo mà không làm kênh gặp rủi ro.
- Hoạt động kênh có liên quan thế nào tới inbox, lead, đơn và doanh thu.

### Cam kết cốt lõi

Phần mềm **không thay thế** Meta Business Suite, YouTube Studio hay TikTok Analytics. Nó gom dữ liệu sở hữu của người dùng, chuẩn hóa cách so sánh, giải thích số liệu và lưu lịch sử quyết định/thí nghiệm.

### Nguyên tắc sản phẩm

- **API-first:** ưu tiên API chính thức của nền tảng.
- **AI-optional:** không có AI API thì phần cốt lõi vẫn hoạt động.
- **Read-only trong MVP:** chỉ đọc dữ liệu; không đăng, sửa, xóa bài hoặc chi tiền quảng cáo.
- **Deterministic-first:** số liệu, công thức và cảnh báo cơ bản do code tính; LLM không tự tính lại dữ liệu gốc.
- **Evidence-first:** mọi kết luận phải truy ngược được tới dữ liệu, thời gian và công thức.
- **Human-in-control:** AI chỉ đề xuất; người dùng là người quyết định.
- **Insufficient data là kết quả hợp lệ:** thiếu dữ liệu thì phải nói thiếu, không cố đưa lời khuyên.
- **Business-aware:** view không phải đích cuối; mục tiêu dài hạn là lead, đơn và doanh thu.

---

## 2. Người dùng và phạm vi nền tảng

### Người dùng MVP

Một người vận hành kênh bán hàng, làm video ngắn bằng AI, hiện có Facebook Page, YouTube và TikTok; Instagram sẽ làm sau.

### Nền tảng MVP

- Facebook Page thông qua API chính thức của Meta.
- YouTube channel thông qua YouTube Data API và YouTube Analytics API.
- TikTok account/channel thông qua API chính thức được TikTok cung cấp cho dữ liệu mà tài khoản/quyền ứng dụng thực tế cho phép đọc.

### Để sau MVP

- Instagram.
- Tự động hóa production video.
- Theo dõi/cào dữ liệu đối thủ quy mô lớn.
- Quản lý quảng cáo trả phí.

---

## 3. Phạm vi MVP đã khóa

MVP phải có chín năng lực sau:

1. Kết nối tài khoản YouTube, Facebook Page và TikTok bằng OAuth/quyền đọc tối thiểu theo khả năng API chính thức của từng nền tảng.
2. Đồng bộ thủ công dữ liệu kênh và nội dung, lưu cả bản raw snapshot lẫn dữ liệu chuẩn hóa.
3. Hiển thị bảng nội dung và các chỉ số quan trọng theo nền tảng; trường không có hoặc không được cấp quyền phải được đánh dấu rõ, không suy diễn thay thế.
4. So sánh nội dung theo cùng tuổi bài: ví dụ 1 giờ, 6 giờ, 24 giờ, 72 giờ, 7 ngày và 28 ngày nếu dữ liệu hỗ trợ.
5. Phân tích khung giờ dựa trên dữ liệu thật của từng kênh/nhóm nội dung; không dùng một “giờ vàng” chung cho mọi kênh.
6. Phân tích **Hook Win / CTA Win** theo từng nền tảng và xuyên nền tảng dựa trên `creative_tags`, metric chuẩn hóa, cùng tuổi bài và business outcomes khi có; luôn hiển thị sample size, confidence và giới hạn dữ liệu. Không được đồng nhất nhiều view với hiệu quả bán hàng.
7. Tạo và theo dõi thí nghiệm nội dung nhỏ, kèm quyết định giữ/dừng/thử tiếp.
8. Có chế độ AI tắt, AI nhẹ, AI kết nối và xuất gói dữ liệu cho ChatGPT/Codex hoặc AI khác phân tích trực tiếp.
9. Có Data Health và Audit Log để biết dữ liệu thiếu, trễ, lỗi quyền hoặc kết luận dựa trên mẫu quá nhỏ.

### Ngoài phạm vi MVP

Agent không được tự thêm các tính năng sau:

- Tự đăng bài, sửa caption, xóa nội dung hoặc bật/tắt quảng cáo.
- Tự quyết định đổi chiến lược kênh.
- Tự động gửi hàng loạt prompt cho nhiều AI để “bầu chọn”.
- Scrape dữ liệu riêng tư hoặc lách điều khoản nền tảng.
- Chấm điểm “viral chắc chắn”.
- Tuyên bố quan hệ nhân quả khi chỉ có tương quan.
- Sao chép toàn bộ dashboard của Meta/YouTube.
- Xây CRM, editor video hoặc content production suite hoàn chỉnh.
- Tối ưu kiến trúc cho SaaS nhiều khách hàng trước khi MVP cá nhân hoạt động ổn.

---

## 4. Bốn chế độ AI

### Chế độ 0 — OFF

- Không gọi AI API.
- Dùng công thức, rule và template giải thích có sẵn.
- Vẫn đồng bộ, so sánh, cảnh báo dữ liệu và xuất file bình thường.

### Chế độ 1 — LIGHT

AI chỉ được:

- Giải thích thuật ngữ bằng ngôn ngữ dễ hiểu.
- Viết lại cảnh báo do hệ thống đã xác định.
- Tóm tắt thay đổi đã được code tính sẵn.
- Gợi ý nhãn nội dung để người dùng duyệt.

AI không được tự thay đổi chiến lược hoặc tạo kết luận không có evidence ID.

### Chế độ 2 — CONNECTED ANALYST

- Người dùng tự chọn provider và model.
- AI nhận dữ liệu đã chuẩn hóa, định nghĩa metric và ràng buộc đầu ra.
- AI có thể tạo recommendation draft nhưng người dùng phải duyệt.
- Recommendation phải nêu rõ fact, inference, độ tin cậy, cỡ mẫu, dữ liệu thiếu, rủi ro và phép thử tiếp theo.

### Chế độ 3 — EXPORT ONLY

- Không cần AI API trong ứng dụng.
- Tool tạo một Analysis Bundle để người dùng tải lên ChatGPT, Codex hoặc AI bất kỳ.
- Đây là luồng chính trong giai đoạn người dùng chỉ có API miễn phí hoặc muốn phân tích bằng gói ChatGPT hiện có.

---

## 5. Bộ chuyển AI provider bắt buộc

Trang `Settings > AI Provider` phải có:

- Trạng thái rõ ràng: `OFF`, `LIGHT`, `CONNECTED` hoặc `EXPORT ONLY`.
- Provider đang dùng.
- Model đang dùng.
- Base URL.
- Nút Test connection.
- Quyền tác vụ cho AI.
- Giới hạn request/ngày và ngân sách/tháng.
- Lần gọi gần nhất, token ước tính và chi phí ước tính nếu provider trả dữ liệu usage.

Các provider type dự kiến:

```text
off
export_only
gemini
groq
openrouter
xai
openai
lm_studio
custom_openai_compatible
```

Các field cấu hình tối thiểu:

```text
provider
display_name
base_url
model
api_key_secret_ref
temperature
max_output_tokens
timeout_ms
daily_request_cap
monthly_budget_usd
allowed_tasks[]
enabled
```

Luật bắt buộc:

- Không lưu API key trong browser `localStorage`, source code, log hoặc database dưới dạng plain text.
- API key và OAuth token chỉ tồn tại phía server và phải được mã hóa/giữ trong secret manager phù hợp.
- Không tự đổi provider/model khi lỗi. Fallback mặc định là **tắt**.
- Nếu cho phép fallback về sau, người dùng phải bật rõ ràng và nhìn thấy provider/model thực tế của từng lần gọi.
- Không gửi raw customer PII, đơn hàng hoặc secret cho AI provider.
- Mỗi AI run phải ghi provider, model, thời gian, task, input evidence IDs, output, usage, lỗi và phiên bản prompt.
- Nút “Disable AI now” phải tắt toàn bộ outbound AI calls ngay lập tức.

---

## 6. Chiến lược API AI giai đoạn đầu

Thứ tự thử nghiệm đề xuất, không phải khóa cứng:

1. **Gemini free tier:** dùng cho giải thích/tóm tắt và thử nghiệm đầu tiên. Không gửi dữ liệu nhạy cảm; chính sách free tier có thể cho phép dữ liệu được dùng để cải thiện sản phẩm.
2. **Groq free tier:** dùng cho tác vụ text nhanh, model open-weight và endpoint tương thích OpenAI.
3. **OpenRouter free models:** dùng để thử model linh hoạt; không coi free quota/model availability là nền tảng ổn định cho production.
4. **LM Studio local:** lựa chọn không tốn phí API và riêng tư hơn nếu máy đủ RAM/VRAM.
5. **xAI Grok:** chỉ thêm khi người dùng chủ động chấp nhận trả phí; không mặc định là lựa chọn free/rẻ nhất.

Ghi nhớ: **Grok** là model/dịch vụ của xAI; **Groq** là nền tảng inference khác. Không được nhầm hai tên này.

Ứng dụng không phụ thuộc vào provider cụ thể. Adapter nội bộ phải dùng một interface thống nhất và có contract test.

---

## 7. Phân chia trách nhiệm: code và AI

| Việc | Code/SQL quyết định | AI được tham gia | Người dùng duyệt |
|---|---:|---:|---:|
| Lấy dữ liệu API | Có | Không | Xem trạng thái |
| Lưu raw snapshot | Có | Không | Không cần |
| Tính metric/percentile/rate | Có | Không | Xem công thức |
| Phát hiện thiếu/trễ/lỗi dữ liệu | Có | Chỉ giải thích | Có khi cần sửa quyền |
| So sánh cùng tuổi bài | Có | Chỉ diễn giải | Có |
| Gắn nhãn nội dung | Gợi ý theo rule | Có thể gợi ý | Bắt buộc duyệt |
| Nhận định chiến lược | Cung cấp evidence | Viết bản nháp | Bắt buộc duyệt |
| Đăng/xóa/sửa nội dung | Không trong MVP | Cấm | Không áp dụng |
| Chi tiền quảng cáo | Không trong MVP | Cấm | Không áp dụng |

LLM không được tự tính tổng từ raw rows nếu hệ thống có thể tính bằng SQL/code. LLM chỉ nhận kết quả đã tính kèm định nghĩa.

---

## 8. Chuẩn một recommendation an toàn

Mọi recommendation phải có schema tương đương:

```json
{
  "recommendation_id": "rec_...",
  "scope": "channel|content_group|content",
  "facts": [
    {"statement": "...", "evidence_ids": ["metric_..."]}
  ],
  "inferences": ["..."],
  "confidence": "low|medium|high",
  "sample_size": 0,
  "missing_data": ["..."],
  "risks": ["..."],
  "next_test": {
    "hypothesis": "...",
    "change_one_variable": "...",
    "duration_or_sample_target": "...",
    "success_metric": "...",
    "stop_condition": "..."
  },
  "do_not_conclude": ["..."],
  "requires_human_approval": true
}
```

Không có evidence ID thì không được hiển thị như một kết luận. Có thể hiển thị dưới nhãn “ý tưởng cần kiểm chứng”.

### Ngưỡng an toàn ban đầu

- Mẫu quá nhỏ phải gắn `LOW_SAMPLE`; ngưỡng cụ thể nằm trong Metric Registry và có thể sửa, không hard-code rải rác.
- Không kết luận giờ đăng tốt nhất chỉ từ một vài bài.
- Không so một video 2 giờ tuổi với video 7 ngày tuổi bằng tổng view tuyệt đối.
- Không kết luận nội dung tạo doanh thu nếu chưa có business outcome tương ứng.
- Không coi tương quan là nguyên nhân.
- `Hook Win` và `CTA Win` phải phân biệt tối thiểu giữa **Attention Winner** (giữ/chuyển tương tác tốt), **Platform Winner** (tốt trong một nền tảng/cohort) và **Profit Winner** (có business outcome phù hợp). Không được gắn nhãn Profit Winner nếu chưa có dữ liệu outcome.
- Cross-platform winner chỉ được hiển thị khi cùng một định nghĩa tag/hypothesis có đủ mẫu trên ít nhất hai nền tảng; nếu thiếu nền tảng thứ ba phải ghi rõ `PARTIAL_CROSS_PLATFORM` thay vì suy diễn.

---

## 9. Dữ liệu cần lưu

Các bảng logic tối thiểu:

| Bảng | Mục đích |
|---|---|
| `workspaces` | Không gian làm việc của chủ sản phẩm |
| `channels` | Kênh Facebook/YouTube và timezone |
| `platform_connections` | Trạng thái OAuth, scopes, hết hạn; không chứa secret plain text |
| `contents` | Metadata của video/post |
| `raw_api_snapshots` | Payload gốc, endpoint, thời điểm lấy, checksum |
| `metric_definitions` | Tên, nền tảng, công thức, đơn vị, version, caveat |
| `metric_observations` | Giá trị metric theo content và observed_at |
| `normalized_metrics` | Chỉ số đã chuẩn hóa/cùng tuổi/cohort |
| `creative_tags` | Hook, hook family, format, chủ đề, CTA, CTA family, sản phẩm; nguồn manual/rule/AI |
| `experiments` | Giả thuyết, biến thay đổi, metric thành công, trạng thái |
| `business_outcomes` | Inbox, lead, đơn, doanh thu do người dùng nhập hoặc tích hợp sau |
| `recommendations` | Fact/inference/confidence/evidence/approval |
| `decision_log` | Người dùng đã quyết định gì và kết quả sau đó |
| `ai_runs` | Provider/model/prompt version/evidence/usage/output |
| `sync_jobs` | Lịch sử đồng bộ, cursor, lỗi, retry |
| `audit_logs` | Sự kiện bảo mật và thay đổi quan trọng |

### Quy tắc dữ liệu

- Raw snapshot là append-only; không sửa payload lịch sử.
- Mọi metric có định nghĩa, version, nguồn và timezone rõ ràng.
- Lưu `published_at`, `observed_at`, `content_age_seconds` để so cùng tuổi bài.
- UI phải phân biệt `0`, `null`, `not_available` và `permission_denied`.
- Đồng bộ phải idempotent: chạy lại không tạo bản ghi sai hoặc nhân đôi.
- Mọi phép tính quan trọng có unit test và fixture dữ liệu.
- Khi API đổi định nghĩa metric, tạo version mới thay vì viết đè lịch sử.

---

## 10. Analysis Bundle để mang sang AI khác

Nút `Export Analysis Bundle` tạo gói ZIP hoặc thư mục gồm:

```text
manifest.json
channel_summary.json
content_metrics.csv
content_tags.csv
experiments.csv
business_outcomes.csv
data_quality.json
metric_definitions.json
analysis_instructions.md
```

Yêu cầu:

- Không chứa OAuth token, API key hoặc PII không cần thiết.
- Có timezone, khoảng thời gian, thời điểm export và version schema.
- Có data-quality warnings và danh sách trường thiếu.
- Có metric definitions để AI bên ngoài không đoán sai ý nghĩa.
- Có câu lệnh yêu cầu AI tách FACT/INFERENCE, dẫn evidence row và không kết luận khi mẫu yếu.
- Cho phép export phạm vi ngày/kênh/nhóm nội dung.

Đây là lý do sản phẩm vẫn có giá trị hơn việc chỉ gửi screenshot cho ChatGPT: nó lưu lịch sử chuẩn hóa, so sánh công bằng, theo dõi thí nghiệm, phát hiện dữ liệu lỗi và tạo context nhất quán qua nhiều tháng.

---

## 11. Các màn hình MVP

1. **Onboarding & Connections** — kết nối YouTube/Facebook/TikTok, scopes và trạng thái token.
2. **Overview** — điều gì thay đổi, cảnh báo dữ liệu và việc cần xem; không biến thành màn hình vanity metrics.
3. **Content Explorer** — bảng/filter nội dung, cohort, nền tảng và tag.
4. **Content Detail** — timeline metric, so cùng tuổi và evidence.
5. **Timing Explorer** — hiệu suất theo ngày/giờ, nhóm nội dung, cỡ mẫu và confidence.
6. **Creative Winners** — Hook Win / CTA Win theo platform, content group và cross-platform; tách Attention/Platform/Profit Winner, hiển thị sample size, confidence, missing data và evidence.
7. **Experiments & Decisions** — giả thuyết, checklist, kết quả và quyết định.
8. **AI Provider Settings** — chọn/tắt provider, model, quyền và budget cap.
9. **Export Center** — tạo và kiểm tra Analysis Bundle.
10. **Data Health & Audit** — lần sync, dữ liệu thiếu, quyền lỗi, metric version và AI runs.

---

## 12. Stack mặc định cho vibe coding

Trừ khi chủ sản phẩm đổi quyết định:

- Web app responsive.
- TypeScript + Next.js.
- PostgreSQL; có thể dùng Supabase free tier cho giai đoạn đầu.
- SQL migrations được commit vào repo.
- Tailwind CSS + shadcn/ui hoặc bộ UI tương đương, ưu tiên dashboard rõ ràng.
- Chart library nhẹ như Recharts.
- Unit/integration test bằng Vitest hoặc tương đương.
- End-to-end smoke test bằng Playwright.
- Adapter riêng cho Meta, YouTube, TikTok và từng AI provider.

Không khóa phiên bản package trong DNA. Agent phải kiểm tra docs và compatibility tại thời điểm cài, sau đó khóa bằng lockfile của package manager.

### Kiến trúc logic

```text
Official Platform APIs
        ↓
Connector + Raw Snapshots
        ↓
Normalizer + Metric Registry
        ↓
Deterministic Analytics
        ↓
Dashboard / Experiments / Export
        ↓ optional
AI Adapter → Draft Explanation/Recommendation → Human Approval
```

---

## 13. Bảo mật và giới hạn quyền

- OAuth dùng least privilege và read-only scopes trong MVP.
- Không yêu cầu người dùng dán secret vào chat với coding agent.
- Coding agent phải hướng dẫn người dùng tự đặt secret trong `.env.local`/secret manager.
- `.env*` chứa secret phải nằm trong `.gitignore`; chỉ commit `.env.example` không có giá trị thật.
- Log phải redact token, cookie, email, phone và order data nhạy cảm.
- Không gọi endpoint ghi/xóa của Meta/YouTube/TikTok.
- Có nút disconnect và quy trình xóa token kết nối.
- Có CSRF/state validation trong OAuth.
- Validation ở server; không tin payload từ client.
- Không render trực tiếp nội dung AI chưa sanitize.
- AI output là untrusted input và phải validate theo schema.

---

## 14. Definition of Done của MVP

MVP chỉ được coi là hoàn thành khi:

- [ ] Kết nối được một YouTube channel thật bằng quyền đọc.
- [ ] Kết nối được một Facebook Page thật bằng quyền đọc.
- [ ] Kết nối được một TikTok account/channel thật bằng quyền đọc trong phạm vi API chính thức và quyền ứng dụng thực tế cho phép.
- [ ] Manual sync chạy idempotent và hiển thị lần sync/lỗi rõ ràng.
- [ ] Raw snapshot và normalized metric đều được lưu.
- [ ] Có Metric Registry và công thức/version truy xuất được.
- [ ] Có Content Explorer và Content Detail.
- [ ] Có so sánh cùng tuổi bài và test tự động cho phép tính.
- [ ] Timing Explorer luôn hiển thị cỡ mẫu/cảnh báo, không hứa “giờ vàng”.
- [ ] Creative Winners phân tích được Hook/CTA theo từng nền tảng và cross-platform mà không đánh đồng view với profit; luôn có sample size/confidence/evidence.
- [ ] Tạo, theo dõi và đóng được một experiment.
- [ ] Chuyển được giữa OFF, EXPORT ONLY và ít nhất một provider AI.
- [ ] Không provider/model nào bị đổi ngầm.
- [ ] Export được Analysis Bundle sạch secret và mở được bằng công cụ phổ biến.
- [ ] AI recommendation dẫn evidence, có confidence và bắt buộc human approval.
- [ ] Data Health phát hiện tối thiểu token lỗi, sync lỗi, trường thiếu và dữ liệu cũ.
- [ ] Không có tính năng đăng/xóa/sửa nội dung hoặc chi tiền.
- [ ] Lint, typecheck, unit test, integration test và production build đều pass.
- [ ] Chủ sản phẩm hoàn thành manual acceptance checklist.

---

## 15. Thứ tự triển khai bắt buộc

Agent làm từng vertical slice nhỏ, không dựng cả hệ thống một lần:

### Phase 0 — Foundation

- Scaffold app, database, migrations, auth nội bộ đơn giản.
- Tạo `PROJECT_STATUS.md`, `DECISIONS.md`, `MANUAL_TEST_LOG.md`.
- CI cho lint, typecheck, test và build.

### Phase 1 — Metric Registry + mock data

- Schema lõi, raw snapshot, metric definitions.
- Dashboard chạy bằng fixture/mock data.
- Unit test phép tính và timezone.

### Phase 2 — YouTube vertical slice

- OAuth read-only, một manual sync, raw snapshot, normalize, Content Explorer.
- Manual test bằng channel thật.

### Phase 3 — Facebook Page vertical slice

- OAuth read-only, một manual sync, raw snapshot, normalize.
- Manual test bằng Page thật.

### Phase 4 — TikTok vertical slice

- OAuth/quyền đọc theo API chính thức và khả năng app thực tế, một manual sync, raw snapshot, normalize.
- Chỉ map những metric TikTok thực sự cung cấp; trường unavailable phải ghi rõ trong capability matrix.
- Manual test bằng account/channel thật.

### Phase 5 — Deterministic analytics

- Same-age cohort, baseline, anomaly/data health, Timing Explorer.
- Chuẩn hóa taxonomy cho Hook/CTA và xây Creative Winners bằng code/SQL trước; không cần AI để tính winner.
- Không có AI ở phase này.

### Phase 6 — Experiments + business outcomes

- Tạo giả thuyết, một biến thay đổi, success metric, kết quả, decision log.
- Nhập manual inbox/lead/order/revenue ở mức tối thiểu.
- Cho phép đánh giá Profit Winner khi business outcome đủ dữ liệu; nếu chưa đủ thì chỉ hiển thị Attention/Platform Winner.

### Phase 7 — Export Analysis Bundle

- Export, schema validation, secret/PII scan và prompt hướng dẫn AI ngoài app.

### Phase 8 — AI adapter

- OFF/EXPORT/LIGHT/CONNECTED.
- Provider switch, permission, cap, no silent fallback, audit log.
- Chỉ cho AI dùng dữ liệu đã chuẩn hóa.

### Phase 9 — Hardening

- E2E, security review, error states, token expiry, rate limits, backup/restore test.

Agent không được bắt đầu phase sau khi acceptance criteria của phase hiện tại chưa đạt, trừ khi chủ sản phẩm cho phép rõ ràng.

---

## 16. Giao thức bắt buộc cho mọi vibe coding agent

### Khi bắt đầu mỗi phiên

Agent phải:

1. Đọc `DNA_LOCK.md` toàn bộ.
2. Đọc `PROJECT_STATUS.md`, `DECISIONS.md`, `MANUAL_TEST_LOG.md` nếu tồn tại.
3. Kiểm tra repo, git status, package scripts và test hiện có.
4. Tóm tắt: mục tiêu hiện tại, phase, việc đã xong, blocker và việc nhỏ tiếp theo.
5. Chỉ code sau khi đã xác định acceptance criteria.

### Trong khi code

- Làm thay đổi nhỏ nhất tạo ra một lát cắt chạy được.
- Không sửa code không liên quan.
- Không phá hoặc xóa thay đổi của người dùng.
- Không cài dependency nếu chưa giải thích mục đích.
- Không đổi kiến trúc lớn vì sở thích cá nhân.
- Mỗi công thức analytics phải có test.
- Mỗi tích hợp API phải có mock/fixture và error handling.
- Mỗi thay đổi schema phải có migration.
- Không nói “xong” khi chưa chạy test phù hợp.

### Sau khi code

Agent phải tự chạy tối thiểu những lệnh có sẵn và phù hợp:

```text
format/check
lint
typecheck
unit tests
integration tests
production build
```

Sau đó agent báo:

- Đã thay đổi gì.
- File nào quan trọng.
- Test nào đã chạy và kết quả.
- Điều gì chưa test được.
- Có cần manual test hay không.
- Bước nhỏ tiếp theo.

### Khi cần người dùng manual test

Agent phải **dừng đúng chỗ**, không giả định test đã pass, và đưa checklist chính xác theo mẫu:

```markdown
## MANUAL TEST — [tên test]

Mục tiêu: ...
Điều kiện trước: ...

1. Mở ...
2. Bấm ...
3. Nhập dữ liệu giả/không nhạy cảm ...
4. Quan sát ...

Kết quả mong đợi:
- ...

Bro trả lời theo mẫu:
- PASS/FAIL:
- Bước bị lỗi:
- Thông báo lỗi nguyên văn:
- Ảnh chụp nếu có:
- Hành vi thực tế:
```

Khi người dùng trả kết quả, agent phải:

1. Đọc toàn bộ output/ảnh/log.
2. Phân loại: pass, code bug, config bug, permission/API limitation hoặc chưa đủ bằng chứng.
3. Nếu lỗi, tái hiện bằng test tự động khi có thể trước khi sửa.
4. Sửa nhỏ nhất, chạy lại test tự động.
5. Yêu cầu retest chỉ những bước bị ảnh hưởng.
6. Cập nhật `MANUAL_TEST_LOG.md` và `PROJECT_STATUS.md`.

---

## 17. Các file ghi nhớ dự án

Agent phải duy trì:

### `PROJECT_STATUS.md`

- Phase hiện tại.
- Đã hoàn thành.
- Đang làm.
- Blocker.
- Test gần nhất.
- Việc nhỏ tiếp theo.

### `DECISIONS.md`

Mỗi quyết định gồm ngày, bối cảnh, lựa chọn, lý do, trade-off và người duyệt.

### `MANUAL_TEST_LOG.md`

Lưu ngày, build/commit, checklist, kết quả, lỗi và trạng thái retest. Không lưu secret.

### `docs/METRIC_REGISTRY.md`

Định nghĩa metric, nguồn API, công thức, đơn vị, timezone, version và caveat.

### `docs/API_CAPABILITY_MATRIX.md`

Endpoint/scopes/quota/trường dữ liệu thực tế theo từng nền tảng. Phải đánh dấu trường nào unavailable thay vì chế số liệu thay thế.

Nếu các file chưa có, tạo ở Phase 0. `DNA_LOCK.md` không thay thế status log.

---

## 18. Prompt mở phiên cho Codex/Antigravity

Copy prompt này khi bắt đầu hoặc khi AI bị mất context:

```text
Bạn là coding partner của dự án Channel Profit Analyst.

Trước khi làm bất kỳ thay đổi nào:
1) đọc toàn bộ DNA_LOCK.md;
2) đọc PROJECT_STATUS.md, DECISIONS.md, MANUAL_TEST_LOG.md và docs liên quan;
3) kiểm tra repo và git status;
4) tóm tắt mục tiêu cốt lõi, phase hiện tại, phần đã hoàn thành, blocker và acceptance criteria của việc tiếp theo.

Không tự mở rộng scope, không sửa DNA_LOCK.md, không đổi provider/model ngầm, không cho AI quyết định hoặc ghi dữ liệu nền tảng. Core phải chạy được khi AI OFF. Chỉ triển khai vertical slice nhỏ nhất tiếp theo. Sau khi code, chạy lint/typecheck/tests/build phù hợp. Nếu cần tôi test thủ công, dừng lại và đưa checklist chính xác; chờ output của tôi rồi mới tiếp tục. Cập nhật PROJECT_STATUS.md, DECISIONS.md và MANUAL_TEST_LOG.md khi phù hợp.

Yêu cầu hiện tại của tôi: [DÁN MỘT VIỆC NHỎ Ở ĐÂY]
```

### Prompt tiếp tục sau manual test

```text
Đây là kết quả manual test của tôi:
[DÁN CHECKLIST, LỖI, LOG HOẶC ẢNH]

Hãy đọc output trước khi sửa code. Phân loại nguyên nhân, kiểm tra xem có thể tái hiện bằng automated test không, rồi thực hiện bản sửa nhỏ nhất. Chạy lại test liên quan, cho tôi checklist retest chỉ phần bị ảnh hưởng, và cập nhật MANUAL_TEST_LOG.md cùng PROJECT_STATUS.md. Không giả định lỗi đã hết nếu chưa có bằng chứng.
```

---

## 19. Câu hỏi chống lệch scope

Trước mỗi feature, agent phải tự trả lời:

1. Feature này có giúp hiểu dữ liệu hoặc ra quyết định xây kênh bán hàng an toàn hơn không?
2. Có thể làm bằng code/rule thay vì AI không?
3. Dữ liệu có đến từ API chính thức hoặc người dùng nhập không?
4. Có evidence và audit được không?
5. Có làm tăng quyền ghi, tự động hóa hoặc rủi ro tài chính không?
6. Có nằm trong phase hiện tại không?
7. Nếu bỏ feature này, MVP vẫn giải quyết nỗi đau cốt lõi chứ?

Nếu câu 5 là “có” hoặc câu 6 là “không”, agent phải dừng và hỏi chủ sản phẩm.

---

## 20. Những điều tuyệt đối không được hứa

- Không hứa tăng view, viral, tăng doanh thu hoặc “đúng 100%”.
- Không gọi một khung giờ là tốt nhất nếu chưa đủ mẫu.
- Không nói AI hiểu thuật toán Facebook/YouTube/TikTok nội bộ.
- Không suy ra đơn hàng từ engagement khi chưa có dữ liệu outcome.
- Không che giấu dữ liệu thiếu, lỗi API hoặc provider/model đã dùng.
- Không biến recommendation thành hành động tự động trong MVP.

Thước đo thành công của MVP không phải là dashboard đẹp nhất. Đó là: người dùng biết dữ liệu nào đáng tin, hiểu điều gì đã thay đổi, thực hiện một thí nghiệm nhỏ có kiểm soát và lưu lại quyết định mà không đặt kênh vào rủi ro không cần thiết.

---

## 21. Changelog

### v0.2 — 2026-08-18

- Chủ sản phẩm phê duyệt đưa TikTok vào phạm vi MVP, triển khai tuần tự sau YouTube và Facebook.
- Thêm TikTok vào connection, sync, data health, capability matrix, security và Definition of Done; chỉ dùng API chính thức/quyền đọc thực tế được cấp.
- Khóa năng lực **Creative Winners** để phân tích Hook Win / CTA Win theo từng nền tảng và cross-platform.
- Phân biệt Attention Winner, Platform Winner và Profit Winner; không dùng view thay cho business outcome.
- Giữ nguyên nguyên tắc vertical slice: phase hiện tại phải pass acceptance criteria/test trước khi chuyển phase tiếp theo; ưu tiên thay đổi nhỏ, clean code, testable và không tự mở rộng scope.

### v0.1 — 2026-08-12

- Khóa MVP cho Facebook Page + YouTube, Instagram để sau.
- Khóa nguyên tắc API-first, AI-optional, deterministic-first và read-only.
- Thêm bốn chế độ AI, provider switch, no silent fallback và Analysis Bundle.
- Thêm data model, safety contract, Definition of Done và lộ trình vertical slices.
- Thêm giao thức vibe coding, manual test và các prompt tiếp quản context.
