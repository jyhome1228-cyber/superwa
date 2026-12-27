// Only routes observed in the Cafe24 skin on 2026-12-27. Checkout stays native.
(function () {
  const root = 'https://superwa1.cafe24.com/skin-skin1/';
  const category = no => root + 'product/list_thumb.html?cate_no=' + no;
  const groups = { all: 23, new: 25, best: 24, fruit: 27, vegetable: 28, season: 46, food: 48, life: 51, recommend: 45, deals: 44 };
  const routes = {
    root, cart: root + 'order/basket.html', my: root + 'myshop/index.html',
    login: root + 'member/login.html', join: root + 'member/agreement.html',
    review: root + 'review/list.html', guide: root + 'shopinfo/guide.html',
    terms: root + 'member/mall_agreement.html', privacy: root + 'member/privacy.html',
    company: root + 'shopinfo/company.html',
    search: query => root + 'product/search.html?keyword=' + encodeURIComponent(query.trim()),
    category: key => key==='recommend'||key==='deals' ? root+'product/list.html?cate_no='+groups[key] : category(groups[key] || groups.all),
    product: key => {
      const exact = {
        apple: 'product/슈퍼와-마시따-부사-사과-당도선별-품질보장-선물용-2kg-5kg/15/category/27/display/1/',
        persimmon: 'product/슈퍼와-마시따-프리미엄-단감-2kg-5kg-10kg-중과-대과/295/category/27/display/1/',
        grape: 'product/슈퍼와-마시따-샤인머스켓-2kg-4kg/157/category/27/display/1/'
      };
      return exact[key] ? root + encodeURI(exact[key]) : category(groups.vegetable);
    }
  };
  window.SuperwaLive = Object.freeze(routes);
})();
