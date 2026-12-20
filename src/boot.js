Promise.all(artReady)
  .then(() => {
    read();
    if (db.toneDown) softMotion = true;
    title();
    requestAnimationFrame(frame);
  })
  .catch((e) => {
    ov.innerHTML = '<div>街景载入失败　' + e.message + '。请重新打开完整的离线文件。</div>';
    console.error(e);
  });
