(() => {
  document.documentElement.classList.add('js');

  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const navItems = [...document.querySelectorAll('.site-nav a')];
  const sectionLinks = navItems.filter((link) => link.getAttribute('href').startsWith('#'));
  const photoDialog = document.querySelector('.photo-dialog');
  const photoOpen = document.querySelector('[data-open-photo]');
  const photoClose = document.querySelector('[data-close-photo]');

  const closeMenu = (returnFocus = false) => {
    menuButton?.setAttribute('aria-expanded', 'false');
    nav?.classList.remove('is-open');
    const label = menuButton?.querySelector('.menu-toggle__label');
    if (label) label.textContent = 'Меню';
    if (returnFocus) menuButton?.focus();
  };

  menuButton?.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    nav?.classList.toggle('is-open', !expanded);
    const label = menuButton.querySelector('.menu-toggle__label');
    if (label) label.textContent = expanded ? 'Меню' : 'Закрыть';
  });

  navItems.forEach((link) => link.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
      closeMenu(true);
    }
  });

  photoOpen?.addEventListener('click', () => photoDialog?.showModal());
  photoClose?.addEventListener('click', () => photoDialog?.close());
  photoDialog?.addEventListener('click', (event) => {
    if (event.target === photoDialog) photoDialog.close();
  });

  const revealItems = document.querySelectorAll('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  const heroPhotoImage = document.querySelector('.hero__photo img');
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (hero && heroPhotoImage && hasFinePointer && !reduceMotion) {
    let pointerFrame = 0;
    let pointerPoint = null;

    const applyPointerShift = () => {
      pointerFrame = 0;
      if (!pointerPoint) return;
      const { x, y } = pointerPoint;
      heroPhotoImage.style.setProperty('--photo-x', `${(-x * 6).toFixed(1)}px`);
      heroPhotoImage.style.setProperty('--photo-y', `${(-y * 6).toFixed(1)}px`);
      hero.style.setProperty('--title-shift-x', `${(x * 4).toFixed(1)}px`);
      hero.style.setProperty('--title-shift-y', `${(y * 4).toFixed(1)}px`);
    };

    hero.addEventListener('pointermove', (event) => {
      const bounds = hero.getBoundingClientRect();
      pointerPoint = {
        x: Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2)),
        y: Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2)),
      };
      if (!pointerFrame) pointerFrame = requestAnimationFrame(applyPointerShift);
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      pointerPoint = null;
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      heroPhotoImage.style.removeProperty('--photo-x');
      heroPhotoImage.style.removeProperty('--photo-y');
      hero.style.removeProperty('--title-shift-x');
      hero.style.removeProperty('--title-shift-y');
    });
  }

  const ticketForm = document.querySelector('[data-ticket-booking]');
  if (ticketForm) {
    const visitDate = ticketForm.querySelector('#visit-date');
    const adultInput = ticketForm.querySelector('#adult-count');
    const childInput = ticketForm.querySelector('#child-count');
    const confirmation = document.querySelector('[data-booking-confirmation]');
    const totalOutput = document.querySelector('#ticket-total');
    const summaryDate = document.querySelector('[data-summary-date]');
    const totalTickets = document.querySelector('[data-ticket-count]');
    const adultRow = document.querySelector('[data-summary-adults]');
    const childRow = document.querySelector('[data-summary-children]');

    const localToday = new Date();
    const padDatePart = (part) => String(part).padStart(2, '0');
    visitDate.min = `${localToday.getFullYear()}-${padDatePart(localToday.getMonth() + 1)}-${padDatePart(localToday.getDate())}`;

    const readCount = (input) => {
      const parsed = Number.parseInt(input.value, 10);
      if (!Number.isFinite(parsed)) return 0;
      return Math.max(Number(input.min) || 0, parsed);
    };
    const money = (amount) => `${amount.toLocaleString('ru-RU')} ₴`;
    const ticketWord = (amount) => {
      const lastTwo = amount % 100;
      const last = amount % 10;
      if (last === 1 && lastTwo !== 11) return 'билет';
      if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'билета';
      return 'билетов';
    };

    const renderBookingSummary = () => {
      const adults = readCount(adultInput);
      const children = readCount(childInput);
      const ticketTotal = adults + children;
      const adultAmount = adults * 300;
      const childAmount = children * 180;

      document.querySelector('[data-adult-count-summary]').textContent = String(adults);
      document.querySelector('[data-adult-sum]').textContent = money(adultAmount);
      document.querySelector('[data-child-count-summary]').textContent = String(children);
      document.querySelector('[data-child-sum]').textContent = money(childAmount);
      adultRow.hidden = adults === 0;
      childRow.hidden = children === 0;
      totalOutput.textContent = money(adultAmount + childAmount);
      totalTickets.textContent = `${ticketTotal} ${ticketWord(ticketTotal)}`;
      adultInput.setCustomValidity(ticketTotal === 0 ? 'Выберите хотя бы один билет.' : '');

      ticketForm.querySelectorAll('[data-quantity-target]').forEach((button) => {
        const input = ticketForm.querySelector(`#${button.dataset.quantityTarget}`);
        const value = readCount(input);
        button.disabled = Number(button.dataset.delta) < 0 && value <= 0;
      });
    };

    const updateVisitDate = () => {
      if (!visitDate.value) {
        summaryDate.textContent = 'Выберите дату посещения';
        return;
      }
      const date = new Date(`${visitDate.value}T12:00:00`);
      summaryDate.textContent = new Intl.DateTimeFormat('ru-RU', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      }).format(date);
    };

    ticketForm.querySelectorAll('[data-quantity-target]').forEach((button) => {
      button.addEventListener('click', () => {
        const input = ticketForm.querySelector(`#${button.dataset.quantityTarget}`);
        const nextValue = readCount(input) + Number(button.dataset.delta);
        input.value = String(Math.max(Number(input.min) || 0, nextValue));
        renderBookingSummary();
      });
    });

    [adultInput, childInput].forEach((input) => {
      input.addEventListener('input', renderBookingSummary);
      input.addEventListener('change', () => {
        input.value = String(readCount(input));
        renderBookingSummary();
      });
    });
    visitDate.addEventListener('change', updateVisitDate);
    visitDate.addEventListener('input', updateVisitDate);

    ticketForm.addEventListener('submit', (event) => {
      event.preventDefault();
      renderBookingSummary();
      if (!ticketForm.reportValidity()) return;

      const adults = readCount(adultInput);
      const children = readCount(childInput);
      const total = adults * 300 + children * 180;
      const formattedDate = new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric', month: 'long', year: 'numeric',
      }).format(new Date(`${visitDate.value}T12:00:00`));
      document.querySelector('[data-confirmation-date]').textContent = `Дата посещения: ${formattedDate}`;
      document.querySelector('[data-confirmation-tickets]').textContent = `${adults} взросл. · ${children} дет. — ${adults + children} ${ticketWord(adults + children)}`;
      document.querySelector('[data-confirmation-total]').textContent = money(total);
      confirmation?.showModal();
    });

    ticketForm.querySelector('[data-confirm-booking]').addEventListener('click', () => ticketForm.requestSubmit());
    document.querySelectorAll('[data-close-booking]').forEach((button) => {
      button.addEventListener('click', () => confirmation?.close());
    });
    confirmation?.addEventListener('click', (event) => {
      if (event.target === confirmation) confirmation.close();
    });

    renderBookingSummary();
    updateVisitDate();
  }

  const plannerForm = document.querySelector('[data-day-planner]');
  if (plannerForm) {
    const rides = [
      { id: 'cloud-express', name: 'Облачный экспресс', category: 'Семейные', minutes: 8, thrill: 1, minAge: 0, description: 'Спокойный круг над аллеей огней.' },
      { id: 'lantern-carousel', name: 'Карусель фонариков', category: 'Карусели', minutes: 6, thrill: 1, minAge: 0, description: 'Мягкое вращение среди светящихся фонарей.' },
      { id: 'sky-swings', name: 'Небесные качели', category: 'Высота', minutes: 7, thrill: 2, minAge: 6, description: 'Качели с обзором на парк.' },
      { id: 'flying-lighthouse', name: 'Летающий маяк', category: 'Высота', minutes: 8, thrill: 2, minAge: 4, description: 'Небольшой подъём и плавное вращение.' },
      { id: 'mirror-maze', name: 'Лабиринт зеркал', category: 'Приключения', minutes: 12, thrill: 1, minAge: 0, description: 'Найди выход среди отражений и света.' },
      { id: 'firefly-tunnel', name: 'Туннель светлячков', category: 'Семейные', minutes: 10, thrill: 1, minAge: 0, description: 'Короткая прогулка по световому тоннелю.' },
      { id: 'pirate-pier', name: 'Пиратская пристань', category: 'Вода', minutes: 9, thrill: 2, minAge: 6, description: 'Путешествие на лодке по тихой бухте.' },
      { id: 'waterfall-drop', name: 'Водопадный спуск', category: 'Вода', minutes: 7, thrill: 3, minAge: 10, description: 'Брызги и быстрый спуск с горки.' },
      { id: 'comet-orbit', name: 'Орбита комет', category: 'Экстрим', minutes: 6, thrill: 3, minAge: 12, description: 'Вращение с резкими сменами направления.' },
      { id: 'planet-vortex', name: 'Планетарный вихрь', category: 'Экстрим', minutes: 7, thrill: 3, minAge: 12, description: 'Динамичный полёт по круговой траектории.' },
      { id: 'bumper-cars', name: 'Бамперные машинки', category: 'Игры', minutes: 8, thrill: 2, minAge: 6, description: 'Весёлые заезды на небольшой площадке.' },
      { id: 'mini-autodrome', name: 'Мини-автодром', category: 'Игры', minutes: 8, thrill: 1, minAge: 3, description: 'Первый самостоятельный круг за рулём.' },
      { id: 'lights-wheel', name: 'Панорама огней', category: 'Высота', minutes: 12, thrill: 1, minAge: 0, description: 'Неспешный обзор парка с высоты.' },
      { id: 'cloud-tower', name: 'Башня облаков', category: 'Экстрим', minutes: 5, thrill: 3, minAge: 12, description: 'Подъём и свободное снижение с высоты.' },
      { id: 'balloon-ride', name: 'Воздушные шары', category: 'Семейные', minutes: 8, thrill: 1, minAge: 0, description: 'Плавный полёт в ярких кабинках.' },
      { id: 'phoenix-wings', name: 'Крылья феникса', category: 'Экстрим', minutes: 6, thrill: 3, minAge: 14, description: 'Высокие качели для любителей скорости.' },
      { id: 'dragon-trail', name: 'Драконья тропа', category: 'Приключения', minutes: 11, thrill: 2, minAge: 5, description: 'Семейная горка с несколькими поворотами.' },
      { id: 'upside-house', name: 'Дом вверх дном', category: 'Приключения', minutes: 10, thrill: 2, minAge: 6, description: 'Комнаты с необычными наклонами и оптикой.' },
      { id: 'river-express', name: 'Речной экспресс', category: 'Вода', minutes: 11, thrill: 1, minAge: 3, description: 'Прогулка по водному маршруту.' },
      { id: 'forest-quest', name: 'Лесной квест', category: 'Игры', minutes: 16, thrill: 1, minAge: 4, description: 'Найди подсказки на коротком маршруте.' },
      { id: 'light-maze', name: 'Световой лабиринт', category: 'Приключения', minutes: 14, thrill: 2, minAge: 7, description: 'Маршрут из цветных коридоров и поворотов.' },
      { id: 'ghost-train', name: 'Поезд-призрак', category: 'Приключения', minutes: 10, thrill: 2, minAge: 10, description: 'Тёмная поездка с мягкими неожиданностями.' },
      { id: 'tea-cups', name: 'Вальс чайных чашек', category: 'Карусели', minutes: 6, thrill: 1, minAge: 3, description: 'Классическая карусель с плавным вращением.' },
      { id: 'gravity-loop', name: 'Гравитационная петля', category: 'Экстрим', minutes: 5, thrill: 3, minAge: 14, description: 'Короткий аттракцион для смелой компании.' },
    ];

    const guestCount = plannerForm.querySelector('#people-count');
    const agesContainer = plannerForm.querySelector('#guest-ages');
    const visitLength = plannerForm.querySelector('#visit-length');
    const startTime = plannerForm.querySelector('#start-time');
    const rideCatalog = document.querySelector('[data-ride-catalog]');
    const itinerary = document.querySelector('[data-itinerary]');
    const emptyPlan = document.querySelector('[data-plan-empty]');
    const printButton = document.querySelector('[data-print-plan]');
    const statusMessage = document.querySelector('[data-plan-message]');
    const selectedRideIds = [];
    let planGenerated = false;

    const wordForCount = (count, one, few, many) => {
      const lastTwo = count % 100;
      const last = count % 10;
      if (last === 1 && lastTwo !== 11) return one;
      if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return few;
      return many;
    };
    const readAges = () => [...agesContainer.querySelectorAll('input')]
      .map((input) => Number.parseInt(input.value, 10))
      .map((age) => Number.isFinite(age) ? Math.max(0, Math.min(99, age)) : 0);
    const chosenLevel = () => Number(plannerForm.querySelector('input[name="thrill"]:checked')?.value || 2);
    const groupSize = () => Number(guestCount.value);
    const activeBreaks = () => {
      const items = [];
      if (plannerForm.querySelector('[name="meal-break"]').checked) items.push({ id: 'meal', name: 'Перерыв на еду', minutes: 40, detail: 'Спокойная пауза для всей компании.' });
      if (plannerForm.querySelector('[name="rest-break"]').checked) items.push({ id: 'rest', name: 'Отдых и вода', minutes: 20, detail: 'Передышка между активностями.' });
      return items;
    };
    const totalVisitMinutes = () => Number(visitLength.value) * 60;
    const breakMinutes = () => activeBreaks().reduce((sum, item) => sum + item.minutes, 0);
    const rideBudget = () => Math.max(0, totalVisitMinutes() - breakMinutes());
    const rideBlockMinutes = (ride) => ride.minutes + 14 + Math.max(0, groupSize() - 4) * 2;
    const selectedRides = () => selectedRideIds.map((id) => rides.find((ride) => ride.id === id)).filter(Boolean);
    const selectedRideMinutes = () => selectedRides().reduce((sum, ride) => sum + rideBlockMinutes(ride), 0);
    const plannedMinutes = () => selectedRideMinutes() + breakMinutes();
    const formatDuration = (minutes) => {
      const hours = Math.floor(minutes / 60);
      const remainder = minutes % 60;
      if (hours && remainder) return `${hours} ч ${remainder} мин`;
      if (hours) return `${hours} ч`;
      return `${minutes} мин`;
    };
    const formatClock = (minutes) => {
      const dayOffset = Math.floor(minutes / 1440);
      const normalized = ((minutes % 1440) + 1440) % 1440;
      const clock = `${String(Math.floor(normalized / 60)).padStart(2, '0')}:${String(normalized % 60).padStart(2, '0')}`;
      return dayOffset ? `${clock} +1 день` : clock;
    };
    const youngestAge = () => Math.min(...readAges());
    const ageFits = (ride) => ride.minAge <= youngestAge();
    const thrillFits = (ride) => ride.thrill <= chosenLevel();
    const hasTimeFor = (ride) => selectedRideMinutes() + rideBlockMinutes(ride) <= rideBudget();

    const renderAgeFields = () => {
      const previousAges = [...agesContainer.querySelectorAll('input')].map((input) => input.value);
      const count = groupSize();
      agesContainer.replaceChildren();
      for (let index = 0; index < count; index += 1) {
        const wrapper = document.createElement('div');
        wrapper.className = 'planner-age-field';
        const label = document.createElement('label');
        const id = `guest-age-${index + 1}`;
        label.htmlFor = id;
        const text = document.createElement('span');
        text.textContent = `Гость ${index + 1}`;
        const input = document.createElement('input');
        input.id = id;
        input.name = `guest-age-${index + 1}`;
        input.type = 'number';
        input.min = '0';
        input.max = '99';
        input.step = '1';
        input.required = true;
        input.inputMode = 'numeric';
        input.value = previousAges[index] || (index === 1 ? '10' : '18');
        input.setAttribute('aria-label', `Возраст гостя ${index + 1}`);
        input.addEventListener('input', clearPlanForChangedSettings);
        input.addEventListener('change', clearPlanForChangedSettings);
        label.append(text, input);
        wrapper.append(label);
        agesContainer.append(wrapper);
      }
    };

    const renderOverview = () => {
      const ages = readAges();
      const guests = groupSize();
      const smallest = ages.length ? Math.min(...ages) : 0;
      const ageWord = wordForCount(smallest, 'год', 'года', 'лет');
      const guestWord = wordForCount(guests, 'гость', 'гостя', 'гостей');
      document.querySelector('[data-group-summary]').textContent = `${guests} ${guestWord} · младшему ${smallest} ${ageWord}`;
      document.querySelector('[data-overview-rides]').textContent = `${selectedRideIds.length} ${wordForCount(selectedRideIds.length, 'остановка', 'остановки', 'остановок')}`;
      document.querySelector('[data-overview-time]').textContent = selectedRideIds.length ? formatDuration(plannedMinutes()) : 'План не собран';
      document.querySelector('[data-overview-budget]').textContent = `${rideBudget()} мин на аттракционы`;

      if (!planGenerated) statusMessage.textContent = 'Настройте параметры и соберите маршрут.';
      else if (!selectedRideIds.length) statusMessage.textContent = 'Подходящих остановок не хватило на это время. Измените настройки или добавьте их вручную.';
      else statusMessage.textContent = `План для ${guests} ${guestWord}; время ожидания и переходов указано примерно.`;
    };

    const makeTimelineEntry = (entry, startMinute, index, rideCount) => {
      const listItem = document.createElement('li');
      listItem.className = `planner-stop${entry.type === 'break' ? ' planner-stop--break' : ''}`;
      const time = document.createElement('span');
      time.className = 'planner-stop__time';
      time.textContent = `${formatClock(startMinute)}–${formatClock(startMinute + entry.minutes)}`;
      const rail = document.createElement('span');
      rail.className = 'planner-stop__rail';
      rail.setAttribute('aria-hidden', 'true');
      const body = document.createElement('div');
      body.className = 'planner-stop__body';
      const copy = document.createElement('div');
      copy.className = 'planner-stop__copy';
      const category = document.createElement('span');
      category.className = 'planner-stop__category';
      category.textContent = entry.type === 'break' ? 'Пауза' : entry.ride.category;
      const title = document.createElement('strong');
      title.className = 'planner-stop__title';
      title.textContent = entry.type === 'break' ? entry.name : entry.ride.name;
      const detail = document.createElement('span');
      detail.className = 'planner-stop__detail';
      detail.textContent = entry.type === 'break'
        ? entry.detail
        : `Катание ${entry.ride.minutes} мин · время на переходы и ожидание — оценка.`;
      copy.append(category, title, detail);
      body.append(copy);
      const duration = document.createElement('span');
      duration.className = 'planner-stop__duration';
      duration.textContent = formatDuration(entry.minutes);
      body.append(duration);

      if (entry.type === 'ride') {
        const actions = document.createElement('div');
        actions.className = 'planner-stop__actions';
        const createAction = (action, label, text, disabled = false) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.dataset.planAction = action;
          button.dataset.planIndex = String(index);
          button.setAttribute('aria-label', label);
          button.textContent = text;
          button.disabled = disabled;
          return button;
        };
        actions.append(
          createAction('up', `Переместить ${entry.ride.name} выше`, '↑', index === 0),
          createAction('down', `Переместить ${entry.ride.name} ниже`, '↓', index === rideCount - 1),
          createAction('remove', `Убрать ${entry.ride.name} из маршрута`, '×'),
        );
        body.append(actions);
      }

      listItem.append(time, rail, body);
      return listItem;
    };

    const renderPlan = () => {
      itinerary.replaceChildren();
      const currentRides = selectedRides();
      if (!currentRides.length) {
        itinerary.hidden = true;
        emptyPlan.hidden = false;
        emptyPlan.textContent = planGenerated
          ? 'Маршрут пуст. Добавьте остановки из каталога или соберите план заново.'
          : 'Ваш маршрут появится здесь после сборки.';
        printButton.disabled = true;
        return;
      }

      emptyPlan.hidden = true;
      itinerary.hidden = false;
      printButton.disabled = false;
      const breaks = activeBreaks();
      const breaksAfter = new Map();
      breaks.forEach((item, breakIndex) => {
        const position = Math.max(1, Math.ceil(currentRides.length * (breakIndex + 1) / (breaks.length + 1)));
        if (!breaksAfter.has(position)) breaksAfter.set(position, []);
        breaksAfter.get(position).push(item);
      });

      const entries = [];
      currentRides.forEach((ride, rideIndex) => {
        entries.push({ type: 'ride', ride, minutes: rideBlockMinutes(ride), rideIndex });
        (breaksAfter.get(rideIndex + 1) || []).forEach((item) => entries.push({ type: 'break', ...item }));
      });

      const [hours, minutes] = (startTime.value || '11:00').split(':').map(Number);
      let cursor = hours * 60 + minutes;
      entries.forEach((entry) => {
        const rideIndex = entry.type === 'ride' ? selectedRideIds.indexOf(entry.ride.id) : -1;
        itinerary.append(makeTimelineEntry(entry, cursor, rideIndex, currentRides.length));
        cursor += entry.minutes;
      });
    };

    const renderCatalog = () => {
      rideCatalog.replaceChildren();
      const smallest = youngestAge();
      rides.forEach((ride, index) => {
        const card = document.createElement('article');
        card.className = 'ride-card';
        card.style.setProperty('--ride-hue', String((index * 37 + 288) % 360));

        const visual = document.createElement('div');
        visual.className = 'ride-card__visual';
        visual.setAttribute('aria-hidden', 'true');
        const number = document.createElement('span');
        number.textContent = String(index + 1).padStart(2, '0');
        const caption = document.createElement('small');
        caption.textContent = ride.category;
        visual.append(number, caption);

        const category = document.createElement('p');
        category.className = 'ride-card__category';
        category.textContent = ride.category;
        const title = document.createElement('h3');
        title.textContent = ride.name;
        const description = document.createElement('p');
        description.className = 'ride-card__description';
        description.textContent = ride.description;
        const meta = document.createElement('div');
        meta.className = 'ride-card__meta';
        const age = document.createElement('span');
        age.textContent = ride.minAge ? `Рекомендация ${ride.minAge}+` : 'Без возрастной планки';
        const level = document.createElement('span');
        level.textContent = `Экстрим ${ride.thrill}/3`;
        const duration = document.createElement('span');
        duration.textContent = `${ride.minutes} мин · поездка`;
        meta.append(age, level, duration);

        const selectedIndex = selectedRideIds.indexOf(ride.id);
        const status = document.createElement('p');
        status.className = 'ride-card__status';
        let canAdd = true;
        if (selectedIndex !== -1) status.textContent = 'Уже добавлен в маршрут.';
        else if (!ageFits(ride)) { status.textContent = `В демо-правилах рекомендован возраст от ${ride.minAge} лет.`; canAdd = false; }
        else if (!thrillFits(ride)) { status.textContent = 'Выше выбранного уровня экстрима.'; canAdd = false; }
        else if (!hasTimeFor(ride)) { status.textContent = 'Не помещается в оставшееся время.'; canAdd = false; }
        else status.textContent = `Подходит гостям от ${ride.minAge} лет по демо-каталогу.`;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ride-card__button';
        button.dataset.rideAction = selectedIndex === -1 ? 'add' : 'remove';
        button.dataset.rideId = ride.id;
        button.disabled = selectedIndex === -1 && !canAdd;
        button.textContent = selectedIndex === -1 ? (canAdd ? 'Добавить в план' : 'Не подходит настройкам') : 'Убрать из плана';
        button.setAttribute('aria-label', `${selectedIndex === -1 ? 'Добавить' : 'Убрать'} ${ride.name} ${selectedIndex === -1 ? 'в маршрут' : 'из маршрута'}`);

        card.append(visual, category, title, description, meta, status, button);
        rideCatalog.append(card);
      });
    };

    const renderAll = () => {
      renderOverview();
      renderPlan();
      renderCatalog();
    };

    function clearPlanForChangedSettings() {
      selectedRideIds.length = 0;
      planGenerated = false;
      renderAll();
    }

    const generatePlan = () => {
      const maxThrill = chosenLevel();
      const remainingBudget = { value: rideBudget() };
      selectedRideIds.length = 0;
      let previousCategory = '';
      const candidates = rides.filter((ride) => ageFits(ride) && ride.thrill <= maxThrill);

      while (true) {
        const available = candidates
          .filter((ride) => !selectedRideIds.includes(ride.id) && rideBlockMinutes(ride) <= remainingBudget.value)
          .sort((first, second) => {
            const firstScore = Math.abs(first.thrill - maxThrill) * 5 + (first.category === previousCategory ? 4 : 0) + first.minutes / 100;
            const secondScore = Math.abs(second.thrill - maxThrill) * 5 + (second.category === previousCategory ? 4 : 0) + second.minutes / 100;
            return firstScore - secondScore || first.name.localeCompare(second.name, 'ru');
          });
        if (!available.length) break;
        const nextRide = available[0];
        selectedRideIds.push(nextRide.id);
        remainingBudget.value -= rideBlockMinutes(nextRide);
        previousCategory = nextRide.category;
      }
      planGenerated = true;
      renderAll();
      document.querySelector('.planner-result').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    };

    guestCount.addEventListener('change', () => {
      renderAgeFields();
      clearPlanForChangedSettings();
    });
    plannerForm.querySelectorAll('input, select').forEach((input) => {
      if (input === guestCount) return;
      input.addEventListener('input', clearPlanForChangedSettings);
      input.addEventListener('change', clearPlanForChangedSettings);
    });
    plannerForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (plannerForm.reportValidity()) generatePlan();
    });

    itinerary.addEventListener('click', (event) => {
      const button = event.target.closest('[data-plan-action]');
      if (!button) return;
      const index = Number(button.dataset.planIndex);
      if (button.dataset.planAction === 'remove') selectedRideIds.splice(index, 1);
      if (button.dataset.planAction === 'up' && index > 0) [selectedRideIds[index - 1], selectedRideIds[index]] = [selectedRideIds[index], selectedRideIds[index - 1]];
      if (button.dataset.planAction === 'down' && index < selectedRideIds.length - 1) [selectedRideIds[index + 1], selectedRideIds[index]] = [selectedRideIds[index], selectedRideIds[index + 1]];
      planGenerated = true;
      renderAll();
    });

    rideCatalog.addEventListener('click', (event) => {
      const button = event.target.closest('[data-ride-action]');
      if (!button || button.disabled) return;
      const index = selectedRideIds.indexOf(button.dataset.rideId);
      if (button.dataset.rideAction === 'remove' && index !== -1) selectedRideIds.splice(index, 1);
      else {
        const ride = rides.find((item) => item.id === button.dataset.rideId);
        if (!ride || !ageFits(ride) || !thrillFits(ride) || !hasTimeFor(ride)) return;
        selectedRideIds.push(ride.id);
      }
      planGenerated = true;
      renderAll();
    });

    printButton.addEventListener('click', () => window.print());
    renderAgeFields();
    renderAll();
  }

  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach((link) => {
          if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-38% 0px -52% 0px' });
    sections.forEach((section) => sectionObserver.observe(section));
  }
})();
