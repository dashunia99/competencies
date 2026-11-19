export const LEARNING_PROGRAMS = {
  Flutter: {
    title: 'Программа «Flutter: стажировка»',
    themes: [
      {
        id: 'fl-t1',
        title: 'Тема 1. Язык Dart и базовые концепции',
        subthemes: [
          {
            id: 'fl-st1-1',
            number: '1.1',
            title: 'Основы ООП в Dart',
            planTime: '4 ч',
            status: 'Принято',
            sections: [
              {
                id: 'fl-sec-1-1-1',
                number: '1.1.1',
                title: 'Инкапсуляция и приватные поля в библиотеках Dart',
                competency: 'Инкапсуляция и структуры данных в Dart',
                planTime: '2 ч',
                status: 'Принято',
                description: 'Изучите принципы сокрытия состояния в Dart с использованием приватных полей (префикс _) на уровне библиотек и файлов.',
                taskCondition: 'Опишите класс User с приватными полями (_id, _email, _token), геттерами для безопасного чтения и фабричным конструктором fromJson.',
                rules: 'Ветка: feature/dart-oop-encapsulation. Результат — ссылка на Pull Request.',
                materials: [
                  { title: 'Официальная документация: Classes in Dart', url: 'https://dart.dev/language/classes' },
                  { title: 'Dart Tour: Libraries and visibility', url: 'https://dart.dev/language/libraries' }
                ],
                taskId: 101
              },
              {
                id: 'fl-sec-1-1-2',
                number: '1.1.2',
                title: 'Наследование, миксины (mixins) и интерфейсы',
                competency: 'Полиморфизм и композиция через mixins в Dart',
                planTime: '2 ч',
                status: 'Принято',
                description: 'Понимание множественного поведения через mixin (with) и контрактов через implements.',
                taskCondition: 'Спроектируйте базовый класс BaseRepository и миксин NetworkLoggerMixin для автоматического логирования сетевых запросов.',
                rules: 'Ветка: feature/dart-mixins. Результат — ссылка на merge request.',
                materials: [
                  { title: 'Официальное руководство: Mixins in Dart', url: 'https://dart.dev/language/mixins' }
                ],
                taskId: 102
              }
            ]
          },
          {
            id: 'fl-st1-2',
            number: '1.2',
            title: 'Асинхронность и реактивные потоки',
            planTime: '6 ч',
            status: 'Возвращено',
            sections: [
              {
                id: 'fl-sec-1-2-1',
                number: '1.2.1',
                title: 'Потоки Stream, StreamController и обработка ошибок',
                competency: 'Реактивное программирование на Stream в Dart',
                planTime: '3 ч',
                status: 'Возвращено',
                description: 'Потоковая передача данных, трансформация потоков (map, where, asyncMap) и корректная отписка для предотвращения утечек памяти.',
                taskCondition: 'Создайте утилиту EventBus с возможностью фильтрации событий по типу и широковещательным потоком (broadcast).',
                rules: 'Ветка: feature/dart-stream-bus. Результат — ссылка на merge request.',
                materials: [
                  { title: 'Официальная документация: Asynchronous programming: Streams', url: 'https://dart.dev/tutorials/language/streams' },
                  { title: 'Flutter Dev: Working with Streams', url: 'https://docs.flutter.dev/data-and-backend/state-mgmt/options#streams' }
                ],
                taskId: 103
              }
            ]
          }
        ]
      },
      {
        id: 'fl-t2',
        title: 'Тема 2. Flutter Framework и State Management',
        subthemes: [
          {
            id: 'fl-st2-1',
            number: '2.1',
            title: 'Архитектурный паттерн Bloc / Cubit',
            planTime: '4 ч',
            status: 'На проверке',
            sections: [
              {
                id: 'fl-sec-2-1-1',
                number: '2.1.1',
                title: 'Single Responsibility и разделение Events / States',
                competency: 'Управление состоянием: Bloc / Cubit, события и состояния',
                planTime: '4 ч',
                status: 'На проверке',
                description: 'Разделение бизнес-логики и UI на базе flutter_bloc. Корректная обработка состояний Loading, Success, Failure.',
                taskCondition: 'Реализуйте экран авторизации с валидацией полей, показом индикатора загрузки и обработкой сетевой ошибки через Cubit.',
                rules: 'Ветка: feature/auth-bloc-cubit. Результат — ссылка на pull request.',
                materials: [
                  { title: 'Официальный сайт Bloc Library: Core Concepts', url: 'https://bloclibrary.dev/#/coreconcepts' },
                  { title: 'Flutter Documentation: State management options', url: 'https://docs.flutter.dev/data-and-backend/state-mgmt/options' }
                ],
                taskId: 104
              }
            ]
          },
          {
            id: 'fl-st2-2',
            number: '2.2',
            title: 'Сетевой стек и локальное хранилище',
            planTime: '3 ч',
            status: 'Не начато',
            sections: [
              {
                id: 'fl-sec-2-2-1',
                number: '2.2.1',
                title: 'Клиент Dio, перехватчики токенов и кэш Hive',
                competency: 'Сетевой слой Dio и хранение в Hive',
                planTime: '3 ч',
                status: 'Не начато',
                description: 'Интеграция сетевого клиента Dio с добавлением Auth Interceptor (автоподстановка Bearer токена) и локального кэша.',
                taskCondition: 'Настроить перехватчик ошибки 401 для вызова логаута и сохранить профиль пользователя в зашифрованный Hive box.',
                rules: 'Ветка: feature/network-dio-hive. Результат — ссылка на merge request.',
                materials: [
                  { title: 'Пакет Dio: Interceptors documentation', url: 'https://pub.dev/packages/dio#interceptors' },
                  { title: 'Официальный гайд Hive DB', url: 'https://docs.hivedb.dev/' }
                ],
                taskId: 105
              }
            ]
          }
        ]
      }
    ]
  },
  Android: {
    title: 'Программа «Android: стажировка»',
    themes: [
      {
        id: 'an-t1',
        title: 'Тема 1. Язык Kotlin и принципы ООП',
        subthemes: [
          {
            id: 'an-st1-1',
            number: '1.1',
            title: 'Объектно-ориентированное проектирование',
            planTime: '4 ч',
            status: 'Принято',
            sections: [
              {
                id: 'an-sec-1-1-1',
                number: '1.1.1',
                title: 'Инкапсуляция, Data-классы и Sealed Interfaces',
                competency: 'ООП: интерфейсы, sealed classes и инкапсуляция',
                planTime: '2 ч',
                status: 'Принято',
                description: 'Изучите моделирование предметной области на Kotlin с использованием закрытых иерархий и иммутабельных данных.',
                taskCondition: 'Опишите модель ответов сетевого слоя через sealed interface NetworkResult<T> с ветками Success, HttpError и ConnectionError.',
                rules: 'Ветка: feature/kotlin-oop-result. Результат — ссылка на pull request.',
                materials: [
                  { title: 'Официальная документация Kotlin: Sealed classes and interfaces', url: 'https://kotlinlang.org/docs/sealed-classes.html' },
                  { title: 'Kotlin Docs: Data classes', url: 'https://kotlinlang.org/docs/data-classes.html' }
                ],
                taskId: 201
              }
            ]
          },
          {
            id: 'an-st1-2',
            number: '1.2',
            title: 'Архитектурные принципы SOLID',
            planTime: '4 ч',
            status: 'Возвращено',
            sections: [
              {
                id: 'an-sec-1-2-1',
                number: '1.2.1',
                title: 'Single Responsibility и Dependency Inversion в Android',
                competency: 'Принципы SOLID в мобильной разработке',
                planTime: '3 ч',
                status: 'Возвращено',
                description: 'Изоляция логики приложения от фреймворка Android и внедрение зависимостей.',
                taskCondition: 'Разделите класс валидатора и класс отправки формы. Внедрите интерфейс через конструктор.',
                rules: 'Ветка: feature/solid-architecture. Результат — ссылка на pull request.',
                materials: [
                  { title: 'Android Developers: Guide to app architecture', url: 'https://developer.android.com/topic/architecture' }
                ],
                taskId: 202
              }
            ]
          }
        ]
      },
      {
        id: 'an-t2',
        title: 'Тема 2. Архитектура Android-приложений',
        subthemes: [
          {
            id: 'an-st2-1',
            number: '2.1',
            title: 'Паттерн MVVM и StateFlow',
            planTime: '4 ч',
            status: 'На проверке',
            sections: [
              {
                id: 'an-sec-2-1-1',
                number: '2.1.1',
                title: 'Управление UI-состоянием во ViewModel',
                competency: 'Архитектурный паттерн MVVM и ViewModel',
                planTime: '4 ч',
                status: 'На проверке',
                description: 'Реализация реактивного экрана со списком элементов с использованием StateFlow и Sealed UI-state.',
                taskCondition: 'Создать экран списка заметок на MVVM. Бизнес-логика фильтрации должна быть изолирована от Fragment.',
                rules: 'Ветка: feature/notes-mvvm. Результат — ссылка на pull request.',
                materials: [
                  { title: 'Официальный гайд Google: ViewModel Overview', url: 'https://developer.android.com/topic/libraries/architecture/viewmodel' },
                  { title: 'Android Developers: StateFlow and SharedFlow', url: 'https://developer.android.com/kotlin/flow/stateflow-and-sharedflow' }
                ],
                taskId: 203
              }
            ]
          },
          {
            id: 'an-st2-2',
            number: '2.2',
            title: 'Работа с сетью и базой данных',
            planTime: '3 ч',
            status: 'Не начато',
            sections: [
              {
                id: 'an-sec-2-2-1',
                number: '2.2.1',
                title: 'Сетевой стек Retrofit и база Room',
                competency: 'Сетевой стек: Retrofit, OkHttp и Room',
                planTime: '3 ч',
                status: 'Не начато',
                description: 'Настройка связки Retrofit + OkHttp с локальным кэшированием сущностей в базе данных Room.',
                taskCondition: 'Настроить перехват ошибок 401 через OkHttp Interceptor и сохранение списка постов в Room DAO.',
                rules: 'Ветка: feature/retrofit-room. Результат — ссылка на pull request.',
                materials: [
                  { title: 'Square Retrofit: Getting started', url: 'https://square.github.io/retrofit/' },
                  { title: 'Android Developers: Save data in a local database using Room', url: 'https://developer.android.com/training/data-storage/room' }
                ],
                taskId: 204
              }
            ]
          }
        ]
      }
    ]
  }
};

// Реальные матрицы из БД с навыками и статусами
export const MATRICES = {
  Flutter: [
    {
      id: 1,
      name: '1. Язык Dart и базовые концепции',
      competencies: [
        { id: 101, name: 'Dart синтаксис, строгая типизация, Null Safety и коллекции (List, Map, Set).', grade: 'Junior', status: 'confirmed' },
        { id: 102, name: 'Асинхронное программирование: Future, async/await и потоки Stream.', grade: 'Junior', status: 'in_progress' }
      ]
    },
    {
      id: 2,
      name: '2. Flutter Framework и State Management',
      competencies: [
        { id: 201, name: 'Дерево виджетов: StatelessWidget vs StatefulWidget, BuildContext.', grade: 'Junior', status: 'confirmed' },
        { id: 202, name: 'Управление состоянием: Bloc / Cubit, события и состояния.', grade: 'Middle', status: 'not_started' }
      ]
    },
    {
      id: 3,
      name: '3. Сетевой слой и архитектура Flutter',
      competencies: [
        { id: 301, name: 'Работа с Dio / Http, перехватчики токенов авторизации.', grade: 'Junior', status: 'not_started' },
        { id: 302, name: 'Локальное хранилище данных: Hive / Isar / SharedPreferences.', grade: 'Junior', status: 'not_started' }
      ]
    }
  ],
  Android: [
    {
      id: 4,
      name: '1. Язык программирования Kotlin и ООП',
      competencies: [
        { id: 401, name: 'Базовый синтаксис, Null Safety, функции высшего порядка и лямбды.', grade: 'Junior', status: 'confirmed' },
        { id: 402, name: 'ООП: подтиповой полиморфизм, интерфейсы, sealed classes и делегаты.', grade: 'Junior', status: 'in_progress' }
      ]
    },
    {
      id: 5,
      name: '2. Архитектура мобильных приложений и UI',
      competencies: [
        { id: 501, name: 'Жизненный цикл Activity и Fragment, Navigation Component.', grade: 'Junior', status: 'confirmed' },
        { id: 502, name: 'Паттерн MVVM, работа с ViewModel и StateFlow/SharedFlow.', grade: 'Junior', status: 'not_started' }
      ]
    },
    {
      id: 6,
      name: '3. Сетевой стек и локальное хранилище',
      competencies: [
        { id: 601, name: 'Сетевой клиент Retrofit, OkHttp перехватчики авторизации.', grade: 'Junior', status: 'not_started' },
        { id: 602, name: 'База данных Room: Entities, DAO, миграции схемы.', grade: 'Junior', status: 'not_started' }
      ]
    }
  ]
};

// Практические задания с историей сдач и статусами
export const INITIAL_TASKS = [
  {
    id: 101,
    stack: 'Flutter',
    number: '1.1.1',
    title: 'Инкапсуляция и приватные поля в библиотеках Dart',
    competency: 'Инкапсуляция и структуры данных в Dart',
    planTime: '2 ч',
    status: 'approved',
    attemptsUsed: 1,
    maxAttempts: 2,
    description: 'Изучите принципы сокрытия состояния в Dart с использованием приватных полей (префикс _) на уровне библиотек и файлов.',
    taskCondition: 'Опишите класс User с приватными полями (_id, _email, _token), геттерами для безопасного чтения и фабричным конструктором fromJson.',
    rules: 'Ветка: feature/dart-oop-encapsulation. Результат — ссылка на Pull Request.',
    materials: [
      { title: 'Официальная документация: Classes in Dart', url: 'https://dart.dev/language/classes' },
      { title: 'Dart Tour: Libraries and visibility', url: 'https://dart.dev/language/libraries' }
    ],
    submissions: [
      {
        id: 1,
        attemptNumber: 1,
        authorFio: 'Иванов Иван',
        date: 'Вчера, 14:30',
        link: 'https://github.com/webant/flutter-user/pull/1',
        comment: 'Реализовал инкапсуляцию и фабричный конструктор.',
        verdict: 'approved',
        expertComment: 'Отличная реализация, инкапсуляция соблюдена корректно.'
      }
    ]
  },
  {
    id: 102,
    stack: 'Flutter',
    number: '1.1.2',
    title: 'Наследование, миксины (mixins) и интерфейсы',
    competency: 'Полиморфизм и композиция через mixins в Dart',
    planTime: '2 ч',
    status: 'approved',
    attemptsUsed: 1,
    maxAttempts: 2,
    description: 'Понимание множественного поведения через mixin (with) и контрактов через implements.',
    taskCondition: 'Спроектируйте базовый класс BaseRepository и миксин NetworkLoggerMixin для автоматического логирования сетевых запросов.',
    rules: 'Ветка: feature/dart-mixins. Результат — ссылка на merge request.',
    materials: [
      { title: 'Официальное руководство: Mixins in Dart', url: 'https://dart.dev/language/mixins' }
    ],
    submissions: [
      {
        id: 2,
        attemptNumber: 1,
        authorFio: 'Иванов Иван',
        date: 'Вчера, 17:15',
        link: 'https://github.com/webant/flutter-mixins/pull/3',
        comment: 'Добавил миксин логгера для репозиториев.',
        verdict: 'approved',
        expertComment: 'Зачтено. Mixin применен по назначению.'
      }
    ]
  },
  {
    id: 103,
    stack: 'Flutter',
    number: '1.2.1',
    title: 'Потоки Stream, StreamController и обработка ошибок',
    competency: 'Реактивное программирование на Stream в Dart',
    planTime: '3 ч',
    status: 'returned',
    attemptsUsed: 1,
    maxAttempts: 2,
    description: 'Потоковая передача данных, трансформация потоков (map, where, asyncMap) и корректная отписка для предотвращения утечек памяти.',
    taskCondition: 'Создайте утилиту EventBus с возможностью фильтрации событий по типу и широковещательным потоком (broadcast).',
    rules: 'Ветка: feature/dart-stream-bus. Результат — ссылка на merge request.',
    materials: [
      { title: 'Официальная документация: Asynchronous programming: Streams', url: 'https://dart.dev/tutorials/language/streams' },
      { title: 'Flutter Dev: Working with Streams', url: 'https://docs.flutter.dev/data-and-backend/state-mgmt/options#streams' }
    ],
    submissions: [
      {
        id: 3,
        attemptNumber: 1,
        authorFio: 'Иванов Иван',
        date: 'Сегодня, 09:20',
        link: 'https://github.com/webant/dart-eventbus/pull/5',
        comment: 'Реализовал базовый EventBus на базе StreamController.broadcast.',
        verdict: 'returned',
        expertComment: 'При повторном вызове не закрывается предыдущий контроллер. Исправьте утечку памяти и отправьте повторно (попытка 2).'
      }
    ]
  },
  {
    id: 104,
    stack: 'Flutter',
    number: '2.1.1',
    title: 'Single Responsibility и разделение Events / States',
    competency: 'Управление состоянием: Bloc / Cubit, события и состояния',
    planTime: '4 ч',
    status: 'pending',
    attemptsUsed: 1,
    maxAttempts: 2,
    description: 'Разделение бизнес-логики и UI на базе flutter_bloc. Корректная обработка состояний Loading, Success, Failure.',
    taskCondition: 'Реализуйте экран авторизации с валидацией полей, показом индикатора загрузки и обработкой сетевой ошибки через Cubit.',
    rules: 'Ветка: feature/auth-bloc-cubit. Результат — ссылка на pull request.',
    materials: [
      { title: 'Официальный сайт Bloc Library: Core Concepts', url: 'https://bloclibrary.dev/#/coreconcepts' },
      { title: 'Flutter Documentation: State management options', url: 'https://docs.flutter.dev/data-and-backend/state-mgmt/options' }
    ],
    submissions: [
      {
        id: 4,
        attemptNumber: 1,
        authorFio: 'Иванов Иван',
        date: 'Сегодня, 11:45',
        link: 'https://github.com/webant/flutter-auth-bloc/pull/2',
        comment: 'Изолировал стейты AuthInitial, AuthLoading, AuthSuccess, AuthFailure. Ожидаю ревью.',
        verdict: 'pending',
        expertComment: ''
      }
    ]
  },
  {
    id: 105,
    stack: 'Flutter',
    number: '2.2.1',
    title: 'Клиент Dio, перехватчики токенов и кэш Hive',
    competency: 'Сетевой слой Dio и хранение в Hive',
    planTime: '3 ч',
    status: 'not_started',
    attemptsUsed: 0,
    maxAttempts: 2,
    description: 'Интеграция сетевого клиента Dio с добавлением Auth Interceptor (автоподстановка Bearer токена) и локального кэша.',
    taskCondition: 'Настроить перехватчик ошибки 401 для вызова логаута и сохранить профиль пользователя в зашифрованный Hive box.',
    rules: 'Ветка: feature/network-dio-hive. Результат — ссылка на merge request.',
    materials: [
      { title: 'Пакет Dio: Interceptors documentation', url: 'https://pub.dev/packages/dio#interceptors' },
      { title: 'Официальный гайд Hive DB', url: 'https://docs.hivedb.dev/' }
    ],
    submissions: []
  },
  {
    id: 201,
    stack: 'Android',
    number: '1.1.1',
    title: 'Инкапсуляция, Data-классы и Sealed Interfaces',
    competency: 'ООП: интерфейсы, sealed classes и инкапсуляция',
    planTime: '2 ч',
    status: 'approved',
    attemptsUsed: 1,
    maxAttempts: 2,
    description: 'Изучите моделирование предметной области на Kotlin с использованием закрытых иерархий и иммутабельных данных.',
    taskCondition: 'Опишите модель ответов сетевого слоя через sealed interface NetworkResult<T> с ветками Success, HttpError и ConnectionError.',
    rules: 'Ветка: feature/kotlin-oop-result. Результат — ссылка на pull request.',
    materials: [
      { title: 'Официальная документация Kotlin: Sealed classes and interfaces', url: 'https://kotlinlang.org/docs/sealed-classes.html' },
      { title: 'Kotlin Docs: Data classes', url: 'https://kotlinlang.org/docs/data-classes.html' }
    ],
    submissions: []
  },
  {
    id: 202,
    stack: 'Android',
    number: '1.2.1',
    title: 'Single Responsibility и Dependency Inversion в Android',
    competency: 'Принципы SOLID в мобильной разработке',
    planTime: '3 ч',
    status: 'returned',
    attemptsUsed: 1,
    maxAttempts: 2,
    description: 'Изоляция логики приложения от фреймворка Android и внедрение зависимостей.',
    taskCondition: 'Разделите класс валидатора и класс отправки формы. Внедрите интерфейс через конструктор.',
    rules: 'Ветка: feature/solid-architecture. Результат — ссылка на pull request.',
    materials: [
      { title: 'Android Developers: Guide to app architecture', url: 'https://developer.android.com/topic/architecture' }
    ],
    submissions: [
      {
        id: 5,
        attemptNumber: 1,
        authorFio: 'Иванов Иван',
        date: 'Вчера, 18:00',
        link: 'https://github.com/webant/android-solid/pull/1',
        comment: 'Разделил классы по SOLID.',
        verdict: 'returned',
        expertComment: 'Зависимость всё ещё создается внутри конструктора жестко через new/конструктор. Используйте внедрение зависимости.'
      }
    ]
  },
  {
    id: 203,
    stack: 'Android',
    number: '2.1.1',
    title: 'Управление UI-состоянием во ViewModel',
    competency: 'Архитектурный паттерн MVVM и ViewModel',
    planTime: '4 ч',
    status: 'pending',
    attemptsUsed: 1,
    maxAttempts: 2,
    description: 'Реализация реактивного экрана со списком элементов с использованием StateFlow и Sealed UI-state.',
    taskCondition: 'Создать экран списка заметок на MVVM. Бизнес-логика фильтрации должна быть изолирована от Fragment.',
    rules: 'Ветка: feature/notes-mvvm. Результат — ссылка на pull request.',
    materials: [
      { title: 'Официальный гайд Google: ViewModel Overview', url: 'https://developer.android.com/topic/libraries/architecture/viewmodel' },
      { title: 'Android Developers: StateFlow and SharedFlow', url: 'https://developer.android.com/kotlin/flow/stateflow-and-sharedflow' }
    ],
    submissions: [
      {
        id: 6,
        attemptNumber: 1,
        authorFio: 'Иванов Иван',
        date: 'Сегодня, 10:10',
        link: 'https://github.com/webant/android-notes-mvvm/pull/4',
        comment: 'Изолировал фильтрацию во ViewModel через StateFlow.',
        verdict: 'pending',
        expertComment: ''
      }
    ]
  },
  {
    id: 204,
    stack: 'Android',
    number: '2.2.1',
    title: 'Сетевой стек Retrofit и база Room',
    competency: 'Сетевой стек: Retrofit, OkHttp и Room',
    planTime: '3 ч',
    status: 'not_started',
    attemptsUsed: 0,
    maxAttempts: 2,
    description: 'Настройка связки Retrofit + OkHttp с локальным кэшированием сущностей в базе данных Room.',
    taskCondition: 'Настроить перехват ошибок 401 через OkHttp Interceptor и сохранение списка постов в Room DAO.',
    rules: 'Ветка: feature/retrofit-room. Результат — ссылка на pull request.',
    materials: [
      { title: 'Square Retrofit: Getting started', url: 'https://square.github.io/retrofit/' }
    ],
    submissions: []
  }
];
