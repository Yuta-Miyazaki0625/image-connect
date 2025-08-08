let images = [];
const targetWidth = 600;

const dropArea = document.getElementById('drop-area');
const preview = document.getElementById('preview');
const canvas = document.getElementById('result-canvas');
const downloadBtn = document.getElementById('download-btn');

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

    // サムネイル画像
    const thumb = document.createElement('img');
    thumb.src = img.src;
    thumb.style.maxWidth = '200px';
    thumb.style.border = '1px solid #ccc';
    container.appendChild(thumb);

    // 削除ボタン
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

    // 並び替え（上）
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

    // 並び替え（下）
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
  downloadBtn.disabled = false;
  canvas.style.display = 'block';
}

downloadBtn.onclick = () => {
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = 'combined.png';
  link.click();
};