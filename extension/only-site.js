// These pages only work for the website. Opened any other way, they go there.
if (/[?&](scan|list)=/.test(location.search)) document.documentElement.classList.add("work");
else location.replace(`${SITE}/app`);
