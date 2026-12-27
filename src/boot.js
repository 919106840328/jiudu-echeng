Promise.all(artReady)
  .then(() => {
    alley09.ready = true;
    if (window.location?.hash === '#jiudu-study') {
      for (const id of ['overlay','hint','touch','tools','sceneBtns']) {
        const el = $(id);
        if (el) el.style.display = 'none';
      }
      journey93.start();
      requestAnimationFrame(frame);
      return;
    }
    read();
    if (db.toneDown) softMotion = true;
    title();
    requestAnimationFrame(frame);
  })
  .catch((e) => {
    ov.innerHTML = '<div>街景载入失败　' + e.message + '。请重新打开完整的离线文件。</div>';
    console.error(e);
  });
