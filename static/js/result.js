
function toggleContainer(btnElem) {
    var content = btnElem.previousElementSibling;
    if (content.classList.contains('expanded')) {
        content.classList.remove('expanded');
        btnElem.classList.remove('expanded');
        btnElem.innerHTML = '<img class="arrow-icon" src="https://static.igem.wiki/teams/5855/members/team-arrow.svg" alt="arrow" />Read more';
    } else {
        content.classList.add('expanded');
        btnElem.classList.add('expanded');
        btnElem.innerHTML = '<img class="arrow-icon" src="https://static.igem.wiki/teams/5855/members/team-arrow.svg" alt="arrow" />Collapse';
    }
}

// 页面加载时，内容区收起，按钮文字初始化
window.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.collapsible-content').forEach(function(content) {
        content.classList.remove('expanded');
    });
    document.querySelectorAll('.read-more-btn').forEach(function(btn) {
        btn.classList.remove('expanded');
        btn.innerHTML = '<img class="arrow-icon" src="https://static.igem.wiki/teams/5855/members/team-arrow.svg" alt="arrow" />Read more';
    });
});
