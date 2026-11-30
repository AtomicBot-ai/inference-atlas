(() => {
const labels={fr:{Projects:'Projets','Engine families':'Familles de moteurs',Technologies:'Technologies',Compare:'Comparer',Lecture:'Cours'},es:{Projects:'Proyectos','Engine families':'Familias de motores',Technologies:'Tecnologías',Compare:'Comparar',Lecture:'Lección'},de:{Projects:'Projekte','Engine families':'Engine-Familien',Technologies:'Technologien',Compare:'Vergleichen',Lecture:'Vortrag'}};
function render(){const l=window.I18N?.lang||'en';document.querySelectorAll('[data-nav-en]').forEach(e=>{e.textContent=l==='ru'?e.dataset.navRu:(labels[l]?.[e.dataset.navEn]||e.dataset.navEn);});}
window.I18N?.on(render);render();
})();
