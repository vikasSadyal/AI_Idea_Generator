// Chrome slows down timers in a tab you aren't looking at. A worker's timers keep their time.
onmessage = ({ data: [id, ms] }) => setTimeout(() => postMessage(id), ms);
