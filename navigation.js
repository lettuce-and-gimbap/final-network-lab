{
  const views={
    home:['home','course-map','walkthrough'],
    concept:['concept','persona','weekly'],
    lab:['lab','regression','calculations','conversion-guide'],
    exam:['exam','results'],
    cases:['cases','design'],
    sources:['sources']
  };
  function navigate(){
    const target=location.hash.slice(1)||'home';
    const active=Object.keys(views).find(key=>views[key].includes(target))||'home';
    Object.values(views).flat().forEach(id=>{
      document.getElementById(id).hidden=!views[active].includes(id);
    });
    document.querySelectorAll('.tabs a').forEach(link=>{
      const selected=link.hash==='#'+active;
      link.classList.toggle('on',selected);
      if(selected)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    requestAnimationFrame(()=>{
      if(target===active)window.scrollTo(0,0);
      else document.getElementById(target)?.scrollIntoView();
    });
  }
  window.addEventListener('hashchange',navigate);
  navigate();
}
