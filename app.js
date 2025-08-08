let images = [];
const targetWidth = 600;
const targetHeight = 600; // 横結合時の高さの基準値（必要に応じて調整）

const dropArea = document.getElementById('drop-area');
const preview = document.getElementById('preview');
const canvas = document.getElementById('result-canvas');
const downloadBtn = document.getElementById('download-btn');

function getDirection() {
  return document.querySelector('input[name="direction"]:checked').value;
}

dropArea.addEventListener('paste', async (e) => {
  let found = false;
  for (const item of e.clipboardData.items) {
    if (item.type.indexOf('image') !== -1) {
      found = true;
      const file = item.getAsFile();
      const img = new Image();
      img.src = URL.createObjectURL(file);
      img.onload = () => {
        images.push(img);
        showPreview();
        renderCombinedImage();
      };
    }
  }
  if (found) {
    e.preventDefault();
  }
});

function showPreview() {
  preview.innerHTML = '';
  images.forEach((img, idx) => {
    const container = document.createElement('div');
    container.style.display = 'inline-block';
    container.style.position = 'relative';
    container.style.margin = '0.5em';

    const thumb = document.createElement('img');
    thumb.src = img.src;
    thumb.style.maxWidth = '200px';
    thumb.style.border = '1px solid #ccc';
    container.appendChild(thumb);

    const delBtn = document.createElement('button');
    delBtn.textContent = '削除';
    delBtn.style.position = 'absolute';
    delBtn.style.top = '5px';
    delBtn.style.right = '5px';
    delBtn.onclick = () => {
      images.splice(idx, 1);
      showPreview();
      renderCombinedImage();
    };
    container.appendChild(delBtn);

    if (idx > 0) {
      const upBtn = document.createElement('button');
      upBtn.textContent = '↑';
      upBtn.style.position = 'absolute';
      upBtn.style.left = '5px';
      upBtn.style.top = '5px';
      upBtn.onclick = () => {
        [images[idx - 1], images[idx]] = [images[idx], images[idx - 1]];
        showPreview();
        renderCombinedImage();
      };
      container.appendChild(upBtn);
    }

    if (idx < images.length - 1) {
      const downBtn = document.createElement('button');
      downBtn.textContent = '↓';
      downBtn.style.position = 'absolute';
      downBtn.style.left = '5px';
      downBtn.style.top = '35px';
      downBtn.onclick = () => {
        [images[idx], images[idx + 1]] = [images[idx + 1], images[idx]];
        showPreview();
        renderCombinedImage();
      };
      container.appendChild(downBtn);
    }

    preview.appendChild(container);
  });
}

function renderCombinedImage() {
  if (images.length === 0) {
    downloadBtn.disabled = true;
    canvas.style.display = 'none';
    return;
  }

  const direction = getDirection();

  if (direction === 'vertical') {
    // 縦結合
    let totalHeight = 0;
    const resizedHeights = images.map(img => {
      const scale = targetWidth / img.width;
      const h = img.height * scale;
      totalHeight += h;
      return h;
    });

    canvas.width = targetWidth;
    canvas.height = totalHeight;
    const ctx = canvas.getContext('2d');

    let y = 0;
    images.forEach((img, i) => {
      const scale = targetWidth / img.width;
      ctx.drawImage(img, 0, y, targetWidth, img.height * scale);
      y += img.height * scale;
    });
  } else {
    // 横結合
    let totalWidth = 0;
    const resizedWidths = images.map(img => {
      const scale = targetHeight / img.height;
      const w = img.width * scale;
      totalWidth += w;
      return w;
    });

    canvas.width = totalWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');

    let x = 0;
    images.forEach((img, i) => {
      const scale = targetHeight / img.height;
      ctx.drawImage(img, x, 0, img.width * scale, targetHeight);
      x += img.width * scale;
    });
  }

  downloadBtn.disabled = false;
  canvas.style.display = 'block';
}

// ラジオボタンの変更時にも再描画
document.querySelectorAll('input[name="direction"]').forEach(radio => {
  radio.addEventListener('change', renderCombinedImage);
});

downloadBtn.onclick = () => {
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = 'combined.png';
  link.click();
};