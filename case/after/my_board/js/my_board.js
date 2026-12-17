const handleClickLoginTab = () => {
    const loginTabBtns = document.querySelectorAll('.login-tab__button');
    if(!loginTabBtns) return;

    const loginInners = document.querySelectorAll('.login-inner');

    loginTabBtns.forEach((btn, i) => {
        btn.addEventListener('click', () => {
            loginTabBtns.forEach(btn => btn.classList.remove('is-active'));
            loginInners.forEach(inner => inner.classList.remove('is-active'));

            loginTabBtns[i].classList.add('is-active');
            loginInners[i].classList.add('is-active');
        });
    });
};

const handleClickSignUpDropDown = () => {
    const termsDetails = document.querySelectorAll('.terms__detail');
    if(!termsDetails) return;

    const termsDropBtns = document.querySelectorAll('.terms__drop-click');

    termsDropBtns.forEach((btn, i) => {
        btn.addEventListener('click', () => {
            termsDetails.forEach((detail, j) => {
                if(i === j) {								
                    if(detail) {
                        termsDropBtns[j].classList.toggle('is-active');
                        $(termsDetails[j]).slideToggle(300);
                    } 
                } else {
                    termsDropBtns[j].classList.remove('is-active');
                    $(termsDetails[j]).slideUp(300);
                }
            });
        });
    });
}; 

const defaultTabSwiper = () => {
    if(!document.querySelector('.default-tab-swiper')) return;

    var swiper = new Swiper('.default-tab-swiper', {
        slidesPerView: "auto",
        spaceBetween: 10,
        freeMode: true,
        breakpoints: {
            769: {spaceBetween: 10,},
            1: {spaceBetween: 8,},
        }
    });
};

//호출
handleClickLoginTab(); 
handleClickSignUpDropDown();
defaultTabSwiper();