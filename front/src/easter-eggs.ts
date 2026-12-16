const pageTitle = document.title;

function updateTitle() {
  document.title = document.hidden ? 'Revenez svp ...' : pageTitle;
}

document.addEventListener('visibilitychange', updateTitle);
updateTitle();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    document.removeEventListener('visibilitychange', updateTitle);
    document.title = pageTitle;
  });
}

console.info(String.raw`    /\_/\
   ( o.o )  +--------------------+
    > ^ <   | Ne cassez pas tout |
            +--------------------+`);
