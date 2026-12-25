(() => {
  const { owner, platforms, cards } = window.PORTFOLIO;
  const app = document.querySelector('#app');
  const header = document.querySelector('.site-header');
  const footer = document.querySelector('.site-footer');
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

  const renderHeader = (isHome) => {
    const [mainContact] = owner.contacts;
    const name = isHome
      ? el('h1', { textContent: owner.name, tabIndex: -1 })
      : el('a', { className: 'owner', href: '#/', textContent: owner.name });
    const actions = [
      ...(owner.resume
        ? [el('a', { className: 'button', href: owner.resume, target: '_blank', rel: 'noopener', textContent: 'Резюме' })]
        : []),
      ...(mainContact
        ? [el('a', { className: 'button button-main', href: mainContact.href, textContent: 'Написати мені' })]
        : []),
    ];
    header.replaceChildren(
      el('div', {}, name, el('p', { className: 'tagline', textContent: owner.tagline })),
      ...(actions.length > 0 ? [el('div', { className: 'actions' }, ...actions)] : []));
  };

  const renderFooter = () => {
    footer.hidden = owner.contacts.length === 0;
    footer.append(
      el('h2', { textContent: 'Контакти' }),
      el('ul', {},
        ...owner.contacts.map(({ label, value, href }) =>
          el('li', {}, `${label}: `, el('a', { href, textContent: value })))));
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
    const status = el('p', { className: 'status', role: 'status' });
    const showCards = () => {
      const visible = cards.filter(({ platform }) => activePlatform === ALL || platform === activePlatform);
      grid.replaceChildren(...visible.map(tile));
      status.textContent = visible.length > 0
        ? `Показано карток: ${visible.length}`
        : `${activePlatform}: карток поки немає.`;
    };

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
      el('div', { className: 'platforms', role: 'group', ariaLabel: 'Платформа' }, ...buttons),
      status,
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
    renderHeader(!card);
    if (card) renderCard(card);
    else renderHome();
  };

  renderFooter();
  renderRoute();
  window.addEventListener('hashchange', () => {
    renderRoute();
    window.scrollTo(0, 0);
    document.querySelector('h1').focus({ preventScroll: true });
  });
})();
