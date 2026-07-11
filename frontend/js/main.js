// Fade-in animation on scroll
const fadeElements = document.querySelectorAll('.fade-in');

const handleScroll = () => {
  fadeElements.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight - 100) {
      el.style.animationPlayState = 'running';
      el.style.opacity = 1;
    }
  });
};
// Trigger on scroll and page load
window.addEventListener('scroll', handleScroll);
window.addEventListener('load', handleScroll);

function logout() {
    localStorage.removeItem("userEmail");
    window.location.href = "login.html";
}