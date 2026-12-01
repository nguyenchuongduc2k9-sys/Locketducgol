// ============================================================
// CẤU HÌNH NGÂN HÀNG CỦA BẠN (THAY ĐỔI TẠI ĐÂY)
// ============================================================
const BANK_CONFIG = {
    bankId: 'vietcombank',        // Mã ngân hàng (vd: vietcombank, mbbank, techcombank, acb...)
    accountNo: '0123456789',      // Số tài khoản nhận tiền
    accountName: 'NGUYEN VAN A',  // Tên chủ tài khoản (viết không dấu)
    template: 'compact2'          // Template QR (compact2, compact, qr_only)
};

// ============================================================
// BIẾN TOÀN CỤC
// ============================================================
let selectedPlan = null;
let selectedPrice = 0;
let selectedPlanName = '';

// ============================================================
// CHỌN GÓI
// ============================================================
function selectPlan(card) {
    // Bỏ chọn tất cả
    document.querySelectorAll('.package-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');

    const plan = card.dataset.plan;
    const price = parseInt(card.dataset.price) || 0;

    selectedPlanName = plan;
    selectedPrice = price;
    selectedPlan = card;

    // Nếu là gói tự chọn, đọc giá trị input
    if (plan === 'Tự chọn') {
        const customInput = document.getElementById('customAmount');
        selectedPrice = parseInt(customInput.value) || 0;
        document.getElementById('displayAmount').textContent = formatMoney(selectedPrice);
    } else {
        document.getElementById('displayAmount').textContent = formatMoney(selectedPrice);
    }

    // Hiển thị khu vực thanh toán
    document.getElementById('paymentSection').classList.add('active');
    document.getElementById('selectedInfo').innerHTML =
        `Bạn đang chọn: <strong>${plan}</strong> — <strong>${formatMoney(selectedPrice)}</strong>`;

    // Tạo QR
    generateQR();
}

// ============================================================
// CẬP NHẬT GIÁ GÓI TỰ CHỌN
// ============================================================
function updateCustomPrice(val) {
    const price = parseInt(val) || 0;
    document.getElementById('customPriceLabel').innerHTML = formatMoney(price) + '<small>đ</small>';

    // Nếu gói tự chọn đang được chọn, cập nhật QR ngay
    if (selectedPlanName === 'Tự chọn') {
        selectedPrice = price;
        document.getElementById('displayAmount').textContent = formatMoney(price);
        document.getElementById('selectedInfo').innerHTML =
            `Bạn đang chọn: <strong>Tự chọn</strong> — <strong>${formatMoney(price)}</strong>`;
        generateQR();
    }
}

// ============================================================
// TẠO QR TỰ ĐỘNG (DÙNG VIETQR QUICK LINK)
// ============================================================
function generateQR() {
    if (selectedPrice <= 0) {
        document.getElementById('qrWrapper').innerHTML =
            '<div class="qr-placeholder">Vui lòng nhập số tiền hợp lệ</div>';
        document.getElementById('displayContent').textContent = '—';
        return;
    }

    // Nội dung chuyển khoản: LOCKET GOLD + gói
    let content = '';
    if (selectedPlanName === 'Tự chọn') {
        content = 'LOCKET GOLD TUY CHON';
    } else {
        content = 'LOCKET GOLD ' + selectedPlanName.toUpperCase().replace(/\s+/g, '');
    }
    // Giới hạn độ dài nội dung (VietQR cho phép tối đa ~50 ký tự với addInfo)
    if (content.length > 50) content = content.substring(0, 50);

    // Cập nhật thông tin hiển thị
    document.getElementById('displayContent').textContent = content;
    document.getElementById('bankInfo').innerHTML = `
        <div class="row"><span class="label">Ngân hàng</span><span class="value">${BANK_CONFIG.bankId.toUpperCase()}</span></div>
        <div class="row"><span class="label">Số tài khoản</span><span class="value">${BANK_CONFIG.accountNo}</span></div>
        <div class="row"><span class="label">Chủ tài khoản</span><span class="value">${BANK_CONFIG.accountName}</span></div>
        <div class="row"><span class="label">Số tiền</span><span class="value gold">${formatMoney(selectedPrice)}</span></div>
        <div class="row"><span class="label">Nội dung</span><span class="value">${content}</span></div>
    `;

    // Tạo URL ảnh VietQR
    const encodedContent = encodeURIComponent(content);
    const encodedName = encodeURIComponent(BANK_CONFIG.accountName);
    const qrUrl = `https://img.vietqr.io/image/${BANK_CONFIG.bankId}-${BANK_CONFIG.accountNo}-${BANK_CONFIG.template}.png?amount=${selectedPrice}&addInfo=${encodedContent}&accountName=${encodedName}`;

    // Hiển thị ảnh QR
    const wrapper = document.getElementById('qrWrapper');
    wrapper.innerHTML = `<img src="${qrUrl}" alt="Mã QR chuyển khoản"
        onerror="this.parentElement.innerHTML='<div class=\\'qr-placeholder\\'>Không tải được QR. Kiểm tra lại cấu hình ngân hàng.</div>'">`;
}

// ============================================================
// FORMAT TIỀN
// ============================================================
function formatMoney(amount) {
    return amount.toLocaleString('vi-VN') + 'đ';
}

// ============================================================
// KHỞI TẠO: TỰ ĐỘNG CHỌN GÓI 1 NĂM KHI TẢI TRANG
// ============================================================
window.addEventListener('DOMContentLoaded', () => {
    const defaultCard = document.querySelector('.package-card[data-plan="1 Năm"]');
    if (defaultCard) {
        selectPlan(defaultCard);
    }
});
