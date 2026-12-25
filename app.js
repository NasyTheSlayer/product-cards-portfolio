(() => {
  const { owner, cards } = window.PORTFOLIO;
  const app = document.querySelector('#app');
  const ALL = 'Усі';
  const siteTitle = `${owner.name}: картки товарів`;
  let activePlatform = ALL;

  const el = (tag, props = {}, ...children) => {
    const { ariaPressed, ...rest } = props;
    const node = Object.assign(document.createElement(tag), rest);
    if (ariaPressed !== undefined) node.setAttribute('aria-pressed', ariaPressed);
    node.append(...children);
    return node;
  };

  const section = (title, ...children) =>
    el('section', { className: 'section' }, el('h2', { textContent: title }), ...children);

  const renderHeader = () => {
    document.querySelector('.owner').textContent = owner.name;
    const contacts = document.querySelector('.contacts');
    contacts.hidden = owner.contacts.length === 0;
    contacts.append(...owner.contacts.map(({ label, href }) => el('a', { textContent: label, href })));
  };

  const tile = (card) =>
    el('li', {},
      el('a', { className: 'tile', href: `#/${card.slug}` },
        el('img', { src: card.images[0].src, alt: '' }),
        el('div', { className: 'tile-text' },
          el('span', { className: 'platform', textContent: card.platform }),
          el('h2', { textContent: card.kind }),
          el('p', { textContent: card.title }))));

  const renderHome = () => {
    const grid = el('ul', { className: 'grid' });
    const showCards = () =>
      grid.replaceChildren(
        ...cards.filter(({ platform }) => activePlatform === ALL || platform === activePlatform).map(tile));

    const platforms = [...new Set(cards.map(({ platform }) => platform))];
    const buttons = [ALL, ...platforms].map((name) =>
      el('button', {
        type: 'button',
        textContent: name,
        ariaPressed: name === activePlatform,
        onclick: () => {
          activePlatform = name;
          buttons.forEach((button) => button.setAttribute('aria-pressed', button.textContent === name));
          showCards();
        },
      }));

    showCards();
    app.replaceChildren(
      el('div', { className: 'intro' },
        el('h1', { textContent: 'Картки товарів для інтернет-магазинів', tabIndex: -1 }),
        el('p', { textContent: 'Фото, характеристики, опис і SEO. Відкрийте картку, щоб побачити її повністю та як вона заповнена в адмінці.' })),
      ...(platforms.length > 1
        ? [el('div', { className: 'platforms', role: 'group', ariaLabel: 'Платформа' }, ...buttons)]
        : []),
      grid);
    document.title = siteTitle;
  };

  const gallery = ({ images }) => {
    const mainImage = el('img');
    const mainLink = el('a', { className: 'gallery-main', target: '_blank', rel: 'noopener' }, mainImage);
    const thumbs = images.map((image, index) =>
      el('button', { type: 'button', onclick: () => select(index) },
        el('img', { src: image.src, alt: image.alt })));
    const select = (selected) => {
      mainImage.src = images[selected].src;
      mainImage.alt = images[selected].alt;
      mainLink.href = images[selected].src;
      thumbs.forEach((thumb, index) => thumb.setAttribute('aria-pressed', index === selected));
    };
    select(0);
    return el('div', {}, mainLink, el('div', { className: 'thumbs' }, ...thumbs));
  };

  const featuresTable = ({ features }) =>
    el('table', { className: 'features' },
      el('tbody', {},
        ...features.map(([name, value]) =>
          el('tr', {}, el('th', { scope: 'row', textContent: name }), el('td', { textContent: value })))));

  const renderCard = (card) => {
    const { seo } = card;
    app.replaceChildren(
      el('a', { className: 'back', href: '#/', textContent: '← Усі картки' }),
      el('div', { className: 'product' },
        gallery(card),
        el('div', {},
          el('span', { className: 'platform', textContent: card.platform }),
          el('h1', { textContent: card.title, tabIndex: -1 }),
          featuresTable(card))),
      section('Опис', el('div', { className: 'description', innerHTML: card.description })),
      section('SEO',
        el('div', { className: 'snippet' },
          el('strong', { textContent: seo.title }),
          el('p', { textContent: seo.description })),
        el('p', {
          className: 'note',
          textContent: `Приблизний вигляд у пошуку. Заголовок: ${seo.title.length} символів, опис: ${seo.description.length}.`,
        })),
      section(`Як картку заповнено в ${card.platform}`,
        el('div', { className: 'admin' },
          ...card.adminScreenshots.map(({ src, caption }) =>
            el('figure', {},
              el('figcaption', { textContent: caption }),
              el('a', { href: src, target: '_blank', rel: 'noopener' },
                el('img', { src, alt: `${caption}: ${card.title}` })))))));
    document.title = `${card.kind} | ${siteTitle}`;
  };

  const renderRoute = () => {
    const card = cards.find(({ slug }) => location.hash === `#/${slug}`);
    if (card) renderCard(card);
    else renderHome();
  };

  renderHeader();
  renderRoute();
  window.addEventListener('hashchange', () => {
    renderRoute();
    window.scrollTo(0, 0);
    app.querySelector('h1').focus({ preventScroll: true });
  });
})();
