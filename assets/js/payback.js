// Payback calculator (Dec 6 2026). Works on any page with [data-payback].
(function(){
  const START={hvac:450,plumbing:350,roofing:9000,electrical:300,other:500};
  const GROWTH=397;
  const money=n=>'$'+Math.round(n).toLocaleString('en-US');
  document.querySelectorAll('[data-payback]').forEach(box=>{
    const q=s=>box.querySelector(s);
    const val=q('[name=val]'),calls=q('[name=calls]'),rate=q('[name=rate]');
    function draw(){
      const v=+val.value,c=+calls.value,r=+rate.value/100;
      q('[data-o=val]').textContent=money(v);
      q('[data-o=calls]').textContent=c;
      q('[data-o=rate]').textContent=Math.round(r*100)+'%';
      const jobs=c*r*52/12;
      q('[data-o=lost]').textContent=money(v*jobs);
      q('[data-o=jobs]').textContent=jobs<1?jobs.toFixed(1):Math.round(jobs);
      const need=Math.max(1,Math.ceil(GROWTH/v));
      q('[data-o=need]').textContent=need+(need==1?' booked job':' booked jobs');
    }
    box.querySelectorAll('[name=trade]').forEach(t=>t.addEventListener('change',()=>{val.value=START[t.value]||500;draw()}));
    [val,calls,rate].forEach(i=>i.addEventListener('input',draw));
    const pre=box.dataset.payback;if(pre&&START[pre]){val.value=START[pre];const t=box.querySelector(`[name=trade][value=${pre}]`);if(t)t.checked=true}
    draw();
  });
})();
