document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     1. HIỆU ỨNG BỤI VÀNG ÁNH KIM LƠ LỬNG (<CANVAS>)
     ========================================================= */
  const canvas = document.getElementById("goldDustCanvas");
  const ctx = canvas.getContext("2d");
  const particles = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  for (let i = 0; i < 45; i++) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 2 + 0.6,
      vy: Math.random() * 0.3 + 0.1,
      vx: (Math.random() - 0.5) * 0.25,
      a: Math.random() * 0.6 + 0.2
    });
  }

  function renderDust() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      p.y -= p.vy;
      p.x += p.vx;
      if (p.y < 0) p.y = canvas.height;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244, 217, 160, ${p.a})`;
      ctx.fill();
    }
    requestAnimationFrame(renderDust);
  }
  renderDust();

  /* =========================================================
     2. HIỆU ỨNG XOAY 3D THEO CHUỘT CHO KHUNG ẢNH & THẺ SẢN PHẨM
     ========================================================= */
  const heroStage = document.getElementById("hero3dStage");
  const heroFrame = document.getElementById("hero3dFrame");

  if (heroStage && heroFrame) {
    heroStage.addEventListener("mousemove", (e) => {
      const rect = heroStage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroFrame.style.transform = `rotateY(${x * 24}deg) rotateX(${-y * 24}deg)`;
    });
    heroStage.addEventListener("mouseleave", () => {
      heroFrame.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }

  document.querySelectorAll(".tilt-3d").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg) translateY(0)";
    });
  });

  /* =========================================================
     3. GIỎ HÀNG TƯƠNG TÁC & TỰ ĐỘNG TÍNH ƯU ĐÃI (10% / 15% / 20%)
     ========================================================= */
  let cart = [];

  const cartBadge = document.getElementById("cartCountBadge");
  const cartTotalQty = document.getElementById("cartTotalQty");
  const cartItemsList = document.getElementById("cartItemsList");
  const cartSubtotalEl = document.getElementById("cartSubtotal");
  const cartDiscountEl = document.getElementById("cartDiscount");
  const cartTotalEl = document.getElementById("cartTotal");
  const cartPromoNote = document.getElementById("cartPromoNote");

  function formatVND(num) {
    return num.toLocaleString("vi-VN") + "đ";
  }

  function updateCartUI() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    let discountRate = 0;
    let giftText = "";
    if (totalQty >= 3) {
      discountRate = 0.2;
      giftText = "Bạn được giảm 20% và nhận Hộp quà đặc biệt (Luxury Collection) ♡";
    } else if (totalQty === 2) {
      discountRate = 0.15;
      giftText = "Bạn được giảm 15% và nhận Hộp quà đôi & thiệp viết tay ♡";
    } else if (totalQty === 1) {
      discountRate = 0.1;
      giftText = "Bạn được giảm 10% và tặng kèm túi giấy thương hiệu Mai Nhiên ♡";
    }

    const discountAmount = Math.round(subtotal * discountRate);
    const finalTotal = subtotal - discountAmount;

    cartBadge.textContent = totalQty;
    cartTotalQty.textContent = totalQty;
    cartSubtotalEl.textContent = formatVND(subtotal);
    cartDiscountEl.textContent = formatVND(discountAmount);
    cartTotalEl.textContent = formatVND(finalTotal);
    cartPromoNote.textContent = giftText;

    cartItemsList.innerHTML = "";
    if (cart.length === 0) {
      cartItemsList.innerHTML = `<li class="empty-cart-msg">Giỏ hàng đang trống. Hãy chọn mẫu trang sức phía trên nhé!</li>`;
      return;
    }

    cart.forEach((item, index) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <strong>${item.name}</strong> (${item.style}) - ${formatVND(item.price)} x ${item.qty}
        <button type="button" class="remove-item-btn" data-index="${index}">Xóa</button>
      `;
      cartItemsList.appendChild(li);
    });

    document.querySelectorAll(".remove-item-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-index"));
        cart.splice(idx, 1);
        updateCartUI();
      });
    });
  }

  document.querySelectorAll(".btn-add-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.getAttribute("data-name");
      const price = Number(btn.getAttribute("data-price"));
      const selectId = btn.getAttribute("data-select");
      const style = document.getElementById(selectId).value;

      const existing = cart.find((item) => item.name === name && item.style === style);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ name, style, price, qty: 1 });
      }

      updateCartUI();
      const oldText = btn.textContent;
      btn.textContent = "Đã thêm ✓";
      setTimeout(() => {
        btn.textContent = oldText;
      }, 900);
    });
  });

  document.getElementById("clearCartBtn").addEventListener("click", () => {
    cart = [];
    updateCartUI();
  });

  /* =========================================================
     4. NÚT BẬT / TẮT NHẠC NỀN CỔ ĐIỂN
     ========================================================= */
  const musicBtn = document.getElementById("musicToggleBtn");
  const musicLabel = document.getElementById("musicBtnLabel");
  let audioCtx = null;
  let isPlaying = false;
  let timer = null;

  const notes = [261.63, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63];
  let step = 0;

  function playNote(freq) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.75);
  }

  musicBtn.addEventListener("click", () => {
    if (!isPlaying) {
      isPlaying = true;
      musicBtn.classList.add("playing");
      musicLabel.textContent = "Nhạc: Bật";
      playNote(notes[step % notes.length]);
      step++;
      timer = setInterval(() => {
        playNote(notes[step % notes.length]);
        step++;
      }, 950);
    } else {
      isPlaying = false;
      musicBtn.classList.remove("playing");
      musicLabel.textContent = "Nhạc: Tắt";
      clearInterval(timer);
    }
  });

  /* =========================================================
     5. XỬ LÝ BIỂU MẪU ĐẶT LỊCH
     ========================================================= */
  document.getElementById("bookingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("fullName").value.trim();
    alert(`Cảm ơn ${name}! Mai Nhiên đã ghi nhận lịch hẹn tư vấn của bạn.`);
    e.target.reset();
  });
});