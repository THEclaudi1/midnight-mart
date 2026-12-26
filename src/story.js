// The Night Shift. A cue sheet and a transaction state machine share one serializable cursor.
export const goods = {
  chips: ['شيبس', 'Chips', 3],
  dates: ['تمر', 'Dates', 9],
  bread: ['خبز', 'Bread', 2],
  soap: ['صابون', 'Soap', 7],
  water: ['ماء', 'Water', 1],
  cola: ['كولا', 'Cola', 3],
  milk: ['حليب', 'Milk', 5],
  juice: ['عصير', 'Juice', 4],
}
export const names = [
  ['فهد', 'Fahad'],
  ['نورة', 'Noura'],
  ['عمران', 'Imran'],
  ['روان', 'Rawan'],
  ['أبو خالد', 'Abu Khaled'],
  ['تركي', 'Turki'],
  ['الغريب', 'The stranger'],
]
const ME = ['بدر', 'Badr'],
  LINE = ['صوت على الخط', 'Voice on the line']
const TILL = ['الصندوق', 'Register'],
  CAM = ['التسجيل', 'Recording'],
  DAD = ['أبوي', 'Dad']
const S = (a, b) => [a, b]
export const baskets = [
  ['chips', 'cola', 'water'],
  ['bread', 'milk', 'dates'],
  ['water', 'juice', 'bread', 'soap'],
  ['juice', 'dates', 'chips'],
  ['bread', 'milk', 'water', 'dates'],
  ['chips', 'cola', 'juice', 'water'],
  ['water', 'water'],
]
const tenders = [0, 20, 20, 0, 50, 20, 10]
const warnings = [
  S('شبكة لو سمحت، ما معي كاش.', 'Card, please. No cash on me.'),
  S('يا ولدي، عطيتك عشرين. عدّها ثانية.', 'I gave you twenty, son. Count again.'),
  S('هذي عشرين. باقي لي فلوس، صح؟', 'That was twenty. You owe me some change, right?'),
  S('قلت لك شبكة. يدك ترجف، فيك شي؟', 'I said card. Your hand’s shaking. You okay?'),
  S('خذ راحتك يا بدر. الخمسين ما تطير.', 'Take your time, Badr. That fifty isn’t going anywhere.'),
  S('عشرين يا خوي. لا تحسبها مرتين.', 'Twenty, man. Don’t count it twice.'),
  S('عشرة. نفس الورقة. نفس الغلطة.', 'Ten. Same note. Same mistake.'),
]
const copy = (value) => JSON.parse(JSON.stringify(value))
export function createStory(api, saved) {
  const { t, toast, fx, event } = api
  const tr = (pair) => t(...pair)
  const label = (id) => (goods[id] ? tr(goods[id]) : '')
  const s = saved
    ? copy(saved)
    : {
        at: 0,
        elapsed: 0,
        entered: false,
        choices: {},
        actor: null,
        ready: false,
        sale: null,
        flags: {
          phone: false,
          outside: false,
          ghost: false,
          move: false,
          power: true,
          spill: false,
          light: true,
          locked: false,
        },
        stock: [],
        mistakes: 0,
        ledger: { cash: 0, card: 0 },
      }
  if (saved && !Number.isInteger(s.at)) throw Error('Invalid cue index')
  let busy = false,
    booted = false,
    snapshot = copy(s)
  function checkpoint() {
    snapshot = copy(s)
    api.checkpoint()
  }
  function set(id, value) {
    s.flags[id] = value
    event(id, value)
  }
  const reply = (name, line, options = [], cb = next) => {
    busy = true
    api.say(tr(name), tr(line), options.map(tr), (i) => {
      busy = false
      cb(i)
    })
  }
  const speak = (name, ar, en) => () => reply(name, S(ar, en))
  const sequence =
    (...lines) =>
    () => {
      const show = (i) =>
        i >= lines.length ? next() : reply(lines[i][0], lines[i][1], [], () => show(i + 1))
      show(0)
    }
  const choose = (field, name, text, options, after) => () =>
    reply(name, text, options, (i) => {
      s.choices[field] = i
      if (after) after(i)
      else next()
    })
  // Optional redial clues, independent of the active task and accessible in either language.
  const mailbox = [
    S(
      'من موظف النهار. إذا ضاع عليك باب المستودع، هو الثاني من اليسار. والمفتاح؟ أمزح، الباب مفتوح.',
      'Day shift here. Storage is the second door from the left. The key? Kidding. It’s open.',
    ),
    S(
      'بلّغوا السواق اللي عندكم إن حق البنشر جايه من الجهة الثانية. لا يقطع الخط، تكفون.',
      'Tell that driver the tyre guy’s coming from across the highway. Please don’t let him try to cross.',
    ),
    S(
      'خذ نسخة من المقطع قبل ما تروح. النظام يمسح أقدم يوم مع أول فاتورة جديدة.',
      'Make a copy before you go. The first new receipt wipes the oldest day of footage.',
    ),
    S(
      'بدّور؟ أمّي تقول جيب خبز معك. خذ زيادة، ما أدري إذا أبو خالد بيتعشّى معنا.',
      'Little moon? Mum says bring bread. Get extra, Abu Khaled might stay for dinner.',
    ),
    S(
      'متى آخر مرة سمعت صوت أخوك؟ تذكّر ضحكته قبل لا تنسى.',
      'When did you last hear your brother’s voice? Remember his laugh while you still can.',
    ),
    S(
      'بدر، معك موظف النهار. بأتأخّر شوي. إذا جاك واحد يشبهك، لا تعطيه بطاقة اسمك.',
      'Badr, it’s day shift. I’m running late. If someone comes in who looks like you, keep your name tag.',
    ),
  ]
  // Badr can read one older entry at the till while each visitor shops.
  const diary = [
    S(
      '١٢:٠٧ • كل شفت اكتبوا اسم اللي يستلم منكم. لا تخلّون الخانة فاضية.',
      '12:07 • Write down the name of whoever takes over your shift. Never leave the box blank.',
    ),
    S(
      '١٢:٤١ • لقينا شاحن جوال تحت طاولة الكاشير. الأخ اللي سأل عنه أمس، لو رجع، عطوه إياه.',
      '12:41 • Found a phone charger under the till. If the boy who asked yesterday comes back, give it to him.',
    ),
    S(
      '١:١٢ • ممنوع الموظف يقطع الخط. حتى لو طلب السواق مساعدة. اتصلوا عليه.',
      '1:12 • Staff mustn’t cross the highway. Even if a driver waves for help. Call them instead.',
    ),
    S(
      '٢:١٤ • الكاميرا الرابعة تصوّر الصندوق. الموظف اللي يطلع فيها ما عاد يداوم معنا.',
      '2:14 • Camera four covers the till. The clerk you see on it doesn’t work here anymore.',
    ),
    S(
      '٣:٠٣ • هادي طلب نكتب رقمه لو لقى أحد مفاتيح موتره. الرقم اللي كتبه رقمي.',
      '3:03 • Hadi left a number in case anyone found his car keys. He wrote down my number.',
    ),
    S(
      '٤:١٦ • استلمت المناوبة من أخوي. الخط خط يدي. أنا أول يوم أداوم هنا.',
      '4:16 • Took over from my brother. That’s my handwriting. Today is my first day.',
    ),
    S(
      '٥:٥٩ • سلّمت المناوبة لـ… الحبر باقي ما نشف.',
      '5:59 • Handed the shift over to… The ink is still wet.',
    ),
  ]
  const cues = []
  let chapter = 0
  const add = (target, objective, action = next, enter) =>
    cues.push({ chapter, target, objective, action, enter })
  function job(id, ar, en, action, enter) {
    add(id, S(ar, en), action, enter)
  }
  function task(id, ar, en, sound, doneAR, doneEN, enter) {
    job(
      id,
      ar,
      en,
      () => {
        fx(sound)
        toast(t(doneAR, doneEN))
        next()
      },
      enter,
    )
  }
  function stock(id, enter) {
    add(
      'box',
      () => t('خذ كرتون ' + label(id) + ' من المخزن', 'Collect ' + label(id).toLowerCase() + ' from storage'),
      () => {
        fx('pickup')
        toast(t('معك كرتون ' + label(id), 'Carrying ' + label(id).toLowerCase()))
        next()
      },
      () => {
        s.empty = id
        event('empty', id)
        enter?.()
      },
    )
    add(
      id,
      () => t('عبّ رف ' + label(id), 'Restock ' + label(id).toLowerCase()),
      () => {
        fx('pickup')
        s.stock.push(id)
        s.empty = null
        event('stock', id)
        toast(t('تمت التعبئة', 'Shelf filled'))
        next()
      },
    )
  }
  const phone = (action, enter) =>
    job(
      'phone',
      'ردّ على تلفون المحل',
      'Answer the store phone',
      () => {
        set('phone', false)
        fx('click')
        action()
      },
      () => {
        enter?.()
        set('phone', true)
      },
    )
  const start = (n) => () => {
    if (s.flags.locked) set('locked', false)
    s.actor = n
    s.ready = false
    api.spawn(n, [...baskets[n]])
  }
  function serve(n, greeting, after, enter) {
    add('customer', S('كلّم الزبون عند الكاشير', 'Speak to the customer at checkout'), greeting, enter)
    add(
      'scan',
      () =>
        t('مرّر ' + label(s.sale.items[0]) + ' على الماسح', 'Scan ' + label(s.sale.items[0]).toLowerCase()) +
        '  ·  ' +
        (s.sale.scanned.length + 1) +
        ' / ' +
        baskets[n].length,
      () => {
        let p = s.sale,
          id = p.items.shift()
        p.scanned.push(id)
        p.total += goods[id][2]
        fx('scan')
        event('sale', copy(p))
        toast(label(id) + '  +' + goods[id][2] + '    /    ' + p.total + t(' ر.س', ' SAR'))
        if (p.items.length) checkpoint()
        else next()
      },
      () => {
        s.sale = { items: [...baskets[n]], scanned: [], total: 0, tender: tenders[n], paid: false }
        event('sale', copy(s.sale))
      },
    )
    const tender = tenders[n]
    add(
      tender ? 'register' : 'terminal',
      () =>
        tender
          ? t(
              'استلم ' + tender + ' ريال واحسب الباقي عند الصندوق',
              'Take ' + tender + ' SAR and give change at the register',
            )
          : t('فعّل جهاز الشبكة', 'Activate the card terminal'),
      () => {
        if (tender) {
          const due = tender - s.sale.total
          const values = [due, due + 1, due - 2 > 0 ? due - 2 : due + 2]
          const shift = (s.mistakes + n) % 3
          values.push(...values.splice(0, shift))
          reply(
            TILL,
            S(
              'الحساب ' + s.sale.total + ' ريال. المدفوع ' + tender + ' ريال. كم ترجع؟',
              'Total ' + s.sale.total + ' SAR. Cash received ' + tender + ' SAR. Give back…',
            ),
            values.map((v) => S(v + ' ر.س', v + ' SAR')),
            (i) => (values[i] === due ? paid() : mistake()),
          )
        } else paid()
      },
      () => {
        event('pay', true)
        toast(
          tender ? t('كاش • ' + tender + ' ريال', 'Cash • ' + tender + ' SAR') : t('شبكة', 'Card payment'),
        )
      },
    )
    add('receipt', S('اطبع الفاتورة وسلّمها', 'Print and hand over the receipt'), () => {
      fx('paper')
      if (after) after()
      else next()
    })
    add(null, null, next, () => {
      s.actor = null
      s.ready = false
      s.sale = null
      event('sale', null)
      api.leave()
    })
  }
  function paid() {
    s.ledger[s.sale.tender ? 'cash' : 'card'] += s.sale.total
    s.sale.paid = true
    event('mood', 'normal')
    event('sale', copy(s.sale))
    fx(s.sale.tender ? 'till' : 'card')
    toast(t('تم الدفع', 'Payment accepted'))
    next()
  }
  function mistake() {
    s.mistakes++
    fx('error')
    event('mood', 'angry')
    reply(names[s.actor], warnings[s.actor], [], () => {
      event('mood', 'normal')
      checkpoint()
    })
  }

  // No lives or soft locks. A mistake reveals an in-world clue and allows a retry.
  function puzzle(name, prompt, answers, correct, hint, pass = 'click') {
    return () =>
      reply(name, prompt, answers, (i) => {
        if (i === correct) {
          fx(pass)
          next()
        } else {
          fx('error')
          reply(ME, hint, [], () => {})
        }
      })
  }
  // Twelve. Teach the register with a card before asking for cash.
  job(
    'register',
    'سجّل حضورك عند الصندوق',
    'Clock in at the register',
    sequence(
      [
        ME,
        S(
          '«بدر»… حتى بطاقة الاسم جاهزة. أول ليلة لي هنا. ست ساعات وخلاص.',
          '“Badr.” They’ve already printed my name tag. First night here. Six hours, that’s all.',
        ),
      ],
      [
        S('ورقة من موظف النهار', 'A note from day shift'),
        S(
          'ناقصنا شيبس، والثلاجة تسرّب. وإذا جاك أحد، مرّر الأغراض واحد واحد وسلّمه الفاتورة.',
          'Chips need filling. Fridge leaks. Scan each item separately and give everyone a receipt.',
        ),
      ],
    ),
  )
  stock('chips', start(0))
  serve(
    0,
    speak(
      names[0],
      'السلام عليكم. ما بقى إلا أنتم فاتحين على هالخط. شبكة يا الغالي.',
      'Evening! You’re the only place still open on this road. Card, please.',
    ),
    speak(
      names[0],
      'تسلم. إذا شفت راعي الشاحنة علّمه إن الكفر الخلفي مبنشر.',
      'Thanks. If you see a truck outside, tell the driver his back tyre’s flat.',
    ),
  )
  task(
    'mop',
    'خذ المسّاحة من دورة المياه',
    'Get the mop from the washroom',
    'pickup',
    'معك المسّاحة',
    'Mop in hand',
    () => {
      set('spill', true)
      start(1)()
    },
  )
  job('spill', 'نشّف الأرض عند الثلاجة', 'Mop the spill by the fridge', () => {
    set('spill', false)
    fx('mop')
    toast(t('الأرض نظيفة', 'Floor dry'))
    next()
  })
  job('fridge', 'افحص جلدة باب الثلاجة', 'Check the fridge seal', () => {
    fx('click')
    toast(t('سكّرت الباب زين • ٤°', 'Seal tightened • 4 °C'))
    next()
  })
  serve(
    1,
    speak(
      names[1],
      'يعطيك العافية. هذي عشرين. خلّ الخبز فوق، ما عليك أمر.',
      'Evening. Here’s twenty. Bread on top, if you don’t mind.',
    ),
    speak(
      names[1],
      'تذكّرت! تلفونكم كان يدق وأنا عند الثلاجة. دقّتين وسكت.',
      'Oh! Your phone rang while I was at the fridge. Twice, then it stopped.',
    ),
  )

  // One. A signal that was once entirely ordinary.
  chapter = 1
  phone(
    sequence(
      [
        LINE,
        S(
          'اسمع… إذا دقّيت دقّتين وقفّلت، اطلع لي. مثل أول.',
          'Listen… If I ring twice and hang up, come get me. Like before.',
        ),
      ],
      [ME, S('مين معي؟ … ألو؟', 'Who is this? … Hello?')],
    ),
    () => {
      set('locked', false)
      set('outside', true)
    },
  )
  task(
    'dates',
    'رتّب علب التمر قبل ما تطلع',
    'Straighten the dates display',
    'pickup',
    'كلها مقلوبة إلا وحدة',
    'All but one had been turned upside down',
    () => set('move', true),
  )
  job(
    'window',
    'كلّم السائق اللي ينتظر برّا',
    'Speak to the driver waiting outside',
    sequence(
      [
        names[2],
        S(
          'والله أدري عن الكفر. لي ساعة واقف هنا. كل ما جيت أدخل أسمع واحد يقول لي اصبر.',
          'I know about the tyre. I’ve stood here an hour. Each time I try to walk inside, someone says wait.',
        ),
      ],
      [ME, S('ارتاح عندنا شوي. بجيب لك موية.', 'Come sit inside for a bit. I’ll get you water.')],
    ),
  )
  stock('water', () => {
    set('outside', false)
    start(2)()
  })
  serve(
    2,
    speak(
      names[2],
      'شكراً يا أخوي. كاش. أقدر أخلّي الشاحنة عندكم لين يطلع الصبح؟',
      'Thanks, brother. Cash. Mind if I leave the truck here till morning?',
    ),
    choose(
      'driver',
      names[2],
      S(
        'على فكرة، واحد عند اللوحة يسأل عن بدر. أقول له إنك هنا؟',
        'By the way, there’s a man at the sign asking for Badr. Tell him you’re here?',
      ),
      [
        S('إيه، قل له إني أنتظره.', 'Yes. Tell him I’m waiting.'),
        S('لا تعلّم أحد إني هنا.', 'Don’t tell anyone I’m here.'),
      ],
    ),
  )
  phone(() =>
    reply(
      LINE,
      s.choices.driver === 0
        ? S('قلت إنك تنتظرني. ليه ما طلعت؟', 'You said you’d wait for me. Why didn’t you come out?')
        : S('قلت له ما يعلّمني. طيب وش أسوي الحين؟', 'You told him to keep quiet. What do I do now?'),
    ),
  )
  job(
    'clock',
    'شيّك على ساعة الجدار',
    'Check the wall clock',
    sequence(
      [ME, S('الساعة ما تأخرت. أنا اللي تأخّرت.', 'The clock isn’t late. I am.')],
      [
        ME,
        S(
          'دقّتين وبس. كانت حركتنا من أيام المدرسة، عشان ما نخسر رصيد.',
          'Two rings, hang up. Our trick from school, to save on phone credit.',
        ),
      ],
    ),
  )

  const cameraNames = [
    S('المواقف', 'Parking'),
    S('الممر', 'Aisle'),
    S('المخزن', 'Storage'),
    S('الصندوق', 'Checkout'),
  ]
  function cameras(order, enter) {
    order.forEach((n, index) => {
      add(
        'monitor',
        () => t('راجع كاميرا ', 'Check camera ') + (n + 1) + ' • ' + tr(cameraNames[n]),
        () => {
          event('camera', true)
        },
        index === 0 ? enter : undefined,
      )
      cues.at(-1).cam = 'cam' + n
      cues.at(-1).lastCam = index === order.length - 1
    })
  }
  chapter = 2
  cameras([0, 3, 1, 2], () => {
    set('ghost', 1)
    fx('whisper')
  })
  job(
    'receipt',
    'افحص آخر فاتورة عند الطابعة',
    'Inspect the last receipt at the printer',
    sequence(
      [
        TILL,
        S(
          'فاتورة ٠٠٠٧ • مويتين • ٤:١٦ ص • قبل سنة، بنفس التاريخ.',
          'Receipt 0007 • Two waters • 4:16 AM • This day last year.',
        ),
      ],
      [
        ME,
        S(
          'شلون طبعتها؟ الورق خلص مع آخر زبون.',
          'How did that print? The roll ran out with the last customer.',
        ),
      ],
    ),
    () => {
      set('ghost', false)
      start(3)()
    },
  )
  task(
    'box',
    'خذ لفة فواتير من المخزن',
    'Fetch a paper roll from storage',
    'pickup',
    'لفة فواتير جديدة',
    'Fresh paper roll',
  )
  task(
    'receipt',
    'ركّب اللفة في الطابعة',
    'Fit the roll in the printer',
    'paper',
    'الطابعة جاهزة',
    'Printer ready',
  )
  serve(
    3,
    choose(
      'rawan',
      names[3],
      S(
        'شبكة. بس قبل ما تحاسبني… اللي واقف وراك، تعرفه؟',
        'Card. Before you ring me up… that guy standing behind you. You know him?',
      ),
      [S('وصفيه لي.', 'Describe him.'), S('ليه؟ وش يسوي؟', 'Why? What’s he doing?')],
      (i) => {
        event('mood', 'scared')
        reply(
          names[3],
          i === 0
            ? S(
                'لابس أسود. طويل. كل ما ركّزت في وجهه… أشوف وجهك.',
                'Tall. Dressed in black. Each time I try to see his face… I see yours.',
              )
            : S(
                'يكرر كلامك بس قبلك بثانية. بالله لا تقول شي.',
                'Repeats what you say, a second before you say it. Please don’t talk.',
              ),
        )
      },
    ),
    sequence(
      [ME, S('ما وراي إلا الجدار.', 'There’s a wall behind me.')],
      [
        names[3],
        S(
          'لا، من هنا أشوفه زين. كاتب على كفّه رقم. أربعة، واحد، ستة.',
          'No, I can see him from here. He’s written a number on his hand. Four, one, six.',
        ),
      ],
    ),
  )
  cameras([2, 1, 3], () => {
    set('ghost', 2)
    set('move', false)
  })
  job(
    'monitor',
    'افتح تسجيل وقت الفاتورة',
    'Find the footage from the receipt',
    puzzle(
      CAM,
      S('اختر الوقت المكتوب على الفاتورة القديمة.', 'Select the timestamp printed on the old receipt.'),
      [S('٠١:٤٦', '01:46'), S('٠٦:١٤', '06:14'), S('٠٤:١٦', '04:16')],
      2,
      S(
        'نفس الأرقام اللي شافتها روان على كفّه. أربعة، واحد، ستة.',
        'The numbers Rawan saw on his hand. Four, one, six.',
      ),
    ),
  )
  job(
    'monitor',
    'قرّر وش تسوي بالتسجيل',
    'Decide what to do with the recording',
    choose(
      'save',
      CAM,
      S(
        '٠٤:١٦ • ملف قديم باسم «هادي». هذا اسم أخوي.',
        '04:16 • Old footage filed under “Hadi”. My little brother’s name.',
      ),
      [S('احفظ نسخة على الجهاز.', 'Keep a copy.'), S('امسح المقطع.', 'Erase the footage.')],
      (i) => {
        fx('click')
        toast(i === 0 ? t('حُفظت نسخة', 'Copy saved') : t('انمسح المقطع', 'Footage erased'))
        next()
      },
    ),
    () => set('ghost', false),
  )

  chapter = 3
  stock('bread', start(4))
  job(
    'milk',
    'رتّب الحليب حسب التاريخ',
    'Rotate the milk by date',
    puzzle(
      S('الألبان', 'Dairy'),
      S('وش نحط في مقدمة الرف عشان ينباع أول؟', 'Which carton goes at the front of the shelf to sell first?'),
      [
        S('ينتهي بكرة', 'Expires tomorrow'),
        S('ينتهي بعد خمسة أيام', 'Expires in five days'),
        S('انتهى أمس', 'Expired yesterday'),
      ],
      0,
      S(
        'أشيل المنتهي وأقدّم أقرب تاريخ صالح.',
        'Pull expired stock. Shortest remaining shelf life up front.',
      ),
      'pickup',
    ),
  )
  serve(
    4,
    sequence(
      [
        names[4],
        S(
          'الموية باردة؟ هادي ما يشرب إلا موية دافية. طلّع له وحدة من الكرتون يا بدّور.',
          'Cold? Hadi only drinks warm water. Get him one from the box, little moon.',
        ),
      ],
      [ME, S('محد يناديني بدّور إلا هادي. من وين تعرفه؟', 'Only Hadi calls me that. How do you know him?')],
      [names[4], S('يا كثر أسئلتك. هذي خمسين، حاسبني.', 'All these questions. Here’s fifty. Ring me up.')],
    ),
    choose(
      'truth',
      names[4],
      S(
        'قبل سنة، يوم تعطّل موتره هنا، قال لي: أخوي بيجي. وش اللي أخّرك؟',
        'Last year when his car broke down here, he told me, “My brother’s coming.” What kept you?',
      ),
      [
        S('كنت صاحي. شفت رقمه وسكّت الجوال.', 'I was awake. I knew his number and muted my phone.'),
        S('كنت نايم. ما سمعت شي.', 'I was asleep. Didn’t hear a thing.'),
      ],
    ),
  )
  phone(() =>
    sequence(
      [
        DAD,
        S(
          'بدر؟ أمك تقول إنك رجعت لنفس البقالة. تكفى اطلع. مرّت سنة على الحادث.',
          'Badr? Your mother says you went back to that shop. Please leave. It’s been a year since the accident.',
        ),
      ],
      [
        ME,
        s.choices.truth === 0
          ? S(
              'يبه، لو إني رديت ما كان قطع الخط لحاله.',
              'Dad, if I’d answered, he wouldn’t have crossed that road alone.',
            )
          : S(
              'قلت لكم كنت نايم. حتى لو… حتى لو دق مرّتين.',
              'I told you I was asleep. Even if… even if he rang twice.',
            ),
      ],
      [DAD, S('يا ولدي، أخوك ما عاد يبي منّك توصيلة.', 'Son, your brother doesn’t need a ride anymore.')],
    )(),
  )
  job(
    'water',
    'دور على موية بدرجة الغرفة',
    'Look for room-temperature water',
    speak(
      ME,
      'هذي كلها باردة. من وين جاب هادي الموية الدافية؟',
      'These are all cold. Where did Hadi find warm water?',
    ),
  )
  task(
    'clock',
    'قارن الساعة بوقت الفاتورة',
    'Compare the clock with the receipt',
    'click',
    'باقي شوي على ٤:١٦',
    'Almost 4:16',
  )

  chapter = 4
  job(
    'light',
    'افصل إنارة المحل',
    'Switch off the shop lights',
    () => {
      fx('click')
      set('light', false)
      toast(t('الإنارة مفصولة', 'Lighting circuit isolated'))
      next()
    },
    () => {
      set('light', true)
      set('power', false)
      fx('fail')
    },
  )
  job(
    'breaker',
    'افحص القاطع بغرفة الكهرباء',
    'Inspect the utility room breaker',
    speak(
      ME,
      'قاطع الثلاجة طايح. لازم أفصلها أول. لحظة… فيه طق بالمخزن.',
      'The fridge tripped it. Need to unplug it first. Wait… someone’s knocking in storage.',
    ),
    () => fx('knock'),
  )
  job(
    'box',
    'فتّش الكراتين في المخزن',
    'Search the boxes in storage',
    sequence(
      [
        ME,
        S(
          'علبة موية دافية. تحتها ورقة بخط هادي.',
          'A bottle of warm water. Under it, a note in Hadi’s handwriting.',
        ),
      ],
      [
        S('ورقة مطويّة', 'Folded note'),
        S(
          'يا بدّور، ما معي شاحن. بدق عليك من البقالة. إذا وصلت وما لقيتني، انتظرني هنا.',
          'Little moon, I forgot my charger. I’ll call from the shop. If you get here and I’m gone, wait here for me.',
        ),
      ],
    ),
  )
  task('fridge', 'افصل فيش الثلاجة', 'Unplug the fridge', 'click', 'الثلاجة مفصولة', 'Fridge disconnected')
  const reset = () =>
    reply(
      S('لوحة الكهرباء', 'Breaker panel'),
      S(
        'حدّد الدائرة اللي تبي تعزلها قبل ما ترجع الكهرب.',
        'Select the faulty circuit to isolate before resetting.',
      ),
      [S('الإنارة', 'Lighting'), S('التبريد', 'Refrigeration'), S('الكاميرات', 'Cameras')],
      (i) => {
        if (i !== 1) {
          fx('error')
          toast(t('فصل القاطع ثانية. تذكّر وش كان يسرّب.', 'Tripped again. Remember what was leaking.'))
          return
        }
        set('power', true)
        fx('restore')
        next()
      },
    )
  job('breaker', 'اعزل العطل ورجّع الكهرب', 'Isolate the fault and restore power', reset)
  job('light', 'شغّل الأنوار', 'Turn the lights back on', () => {
    fx('click')
    set('light', true)
    next()
  })
  task(
    'fridge',
    'تأكّد من الثلاجة الاحتياطية',
    'Check the backup cooler',
    'click',
    '٤° • حوّل العصير لها',
    '4 °C • Use this one for juice',
  )
  stock('juice', start(5))
  serve(
    5,
    speak(
      names[5],
      'عشرين. مستعجل والله، أخوي الكبير جاي ياخذني. من دقيت عليه وهو بالطريق.',
      'Twenty. I’m in a hurry. My big brother’s coming for me. Left the minute I called.',
    ),
    choose(
      'turki',
      names[5],
      S('تبيني أنتظر معك؟ والله وجهك أصفر.', 'Want me to wait with you? You’ve gone pale.'),
      [
        S('إذا وصلت أرسل لي.', 'Let me know when you get home.'),
        S('رح لأخوك. لا تخليه ينتظر.', 'Go to your brother. Don’t keep him waiting.'),
      ],
      (i) =>
        reply(
          names[5],
          i === 0
            ? S(
                'ما معي رقمك. بدق على المحل دقّتين وأقفّل.',
                'I don’t have your number. I’ll ring the shop twice and hang up.',
              )
            : S('يصير خير. دير بالك على نفسك.', 'Okay then. Look after yourself.'),
        ),
    ),
  )
  job(
    'entrance',
    'اقفل مدخل المحل',
    'Lock the front entrance',
    () => {
      s.sealed = true
      set('locked', true)
      fx('door')
      next()
    },
    () => set('locked', false),
  )
  cameras([0, 3], () => {
    set('ghost', 3)
    fx('knock')
  })

  chapter = 5
  phone(
    () =>
      reply(
        LINE,
        s.choices.save === 0
          ? S(
              'شفت التسجيل؟ يوم رنّ التلفون كان معك وقت. هالمرّة باقي لك ساعة.',
              'Saw the recording? There was time when the phone rang. This time you have an hour.',
            )
          : S(
              'مسحت التسجيل. بس الصوت باقي. باقي لك ساعة.',
              'You erased the tape. The sound is still here. One hour left.',
            ),
      ),
    () => set('ghost', false),
  )
  job('register', 'طابق درج الكاش مع المبيعات', 'Reconcile the cash drawer', () => {
    const { cash, card } = s.ledger
    puzzle(
      S('الجرد', 'Cash count'),
      S(
        'المبيعات ' +
          (cash + card) +
          ' ريال، منها شبكة ' +
          card +
          '. بالدرج ' +
          (cash + 2) +
          ' ريال كاش، غير العهدة. وش الفرق؟',
        'Sales ' +
          (cash + card) +
          ' SAR including ' +
          card +
          ' by card. Drawer ' +
          (cash + 2) +
          ' SAR excluding float. What’s off?',
      ),
      [S('ناقص ريالين', 'Short by 2'), S('زايد ريالين', 'Over by 2'), S('مطابق', 'Balances')],
      1,
      S(
        'أطرح الشبكة من المبيعات وأقارن الباقي باللي في الدرج.',
        'Subtract card sales from the total, then compare with the drawer.',
      ),
      'till',
    )()
  })
  job('receipt', 'راجع سجل المبيعات', 'Print the sales journal', () => {
    fx('paper')
    reply(
      ME,
      S(
        'ريالين زيادة. سعر مويتين. مسجّلة على الفاتورة السابعة… وأنا حاسبت ستة بس.',
        'Two extra riyals. Two waters. Logged on receipt seven… but I’ve only served six.',
      ),
    )
  })
  job('entrance', 'افتح للزبون الأخير', 'Unlock for the last customer', () => {
    s.sealed = false
    set('locked', false)
    fx('door')
    next()
  })
  job(
    'clock',
    'راقب ساعة الجدار',
    'Watch the clock',
    speak(ME, 'أسمع دقّتين كل ما تحرّك العقرب.', 'Two rings with every tick.'),
    start(6),
  )
  serve(
    6,
    () =>
      sequence(
        [
          names[6],
          s.choices.driver === 0
            ? S('السواق قال إنك تنتظرني.', 'The driver said you were waiting for me.')
            : S('السواق ما دلّني عليك. عرفت من النور.', 'The driver wouldn’t say. I saw the light.'),
        ],
        [
          names[6],
          S(
            'مويتين. وحدة لي ووحدة لأخوي. معي عشرة، مثل ذيك الليلة.',
            'Two waters. One for me, one for my brother. I’ve got ten, like that night.',
          ),
        ],
      )(),
    () =>
      sequence(
        [TILL, S('فاتورة ٠٠٠٧ • ٤:١٦ ص • اسم الموظف: هادي.', 'Receipt 0007 • 4:16 AM • Cashier: Hadi.')],
        [
          names[6],
          s.choices.truth === 0
            ? S('قلت لهم إنك شفت رقمه. طيب قلها له.', 'You told them you knew his number. Tell him.')
            : S('اللي ينام ما يقدر يسكّت جواله مرتين.', 'A sleeping man can’t mute his phone twice.'),
        ],
        [
          names[6],
          S(
            'إذا رديت يمديك تاخذ مكانه. وإذا طلعت، أنا بكمل الشفت.',
            'Answer, and you can take his place. Walk out, and I’ll finish the shift.',
          ),
        ],
      )(),
  )
  const ending = () => {
    const open = [s.choices.truth, s.choices.save, s.choices.driver].filter((x) => x === 0).length >= 2
    const answers = [
      S('أبدّل معه. أنا اللي أعبر الخط.', 'Trade places. I’ll cross the road.'),
      S('أقفل الخط وأمشي.', 'Hang up and leave.'),
    ]
    if (open) answers.unshift(S('هادي، سامحني. كنت صاحي.', 'Hadi, forgive me. I was awake.'))
    reply(
      S('هادي', 'Hadi'),
      open
        ? S('بدّور؟ يا أخي أخيراً رديت! تسمعني؟', 'Little moon? You finally picked up! Can you hear me?')
        : S(
            'بدّور؟ صوتك يقطّع. إذا ودّك نبدّل، قل إيه.',
            'Little moon? You’re breaking up. If you want to trade, say yes.',
          ),
      answers,
      (i) => {
        s.ending = open ? i : i + 1
        next()
      },
    )
  }
  phone(
    () =>
      s.choices.turki === 0
        ? reply(ME, S('يمكن تركي وصل بالسلامة… ألو؟', 'Maybe Turki made it home safe… Hello?'), [], ending)
        : ending(),
    () => {
      set('ghost', 1)
      fx('whisper')
    },
  )
  chapter = 6
  const endings = [
    [
      S('الرنّة الثالثة', 'A Third Ring'),
      S(
        '«أدري يا بدّور.» ويسكت الخط. لأول مرة من سنة، خلّيت التلفون يدق للمرة الثالثة. هالمرّة أبوي. رديت عليه، وطلبت منه يجي ياخذني.',
        '“I know, little moon.” The line goes quiet. For the first time in a year, I let a phone ring a third time. It’s Dad. I pick up and ask him to come get me.',
      ),
    ],
    [
      S('تبديل المناوبة', 'Shift Swap'),
      S(
        'صحى هادي على صوت أمّي تناديه للدوام. عند الباب، صورتي في برواز أسود. وعلى الخط، أنتظر أحد يردّ.',
        'Hadi wakes to Mum calling him for work. By the front door, my photograph in a black frame. Out on the highway, I wait for someone to pick up.',
      ),
    ],
    [
      S('مكالمة فائتة', 'Missed Call'),
      S(
        'طلعت مع أول ضو. في المراية، الغريب يلبس بطاقة اسمي. وصلت البيت، لقيت رسالة توظيف. أول شفت لي الليلة، من اثنعش للست.',
        'I leave at first light. In the mirror the stranger pins on my name tag. At home I find a job offer. My first shift starts tonight, midnight to six.',
      ),
    ],
  ]
  add(null, null, () => {
    set('phone', false)
    set('ghost', false)
    const [title, body] = endings[s.ending]
    api.end(s.ending, tr(title), tr(body), [title, body])
  })

  if (saved && !cues[s.at]) throw Error('Unknown checkpoint')
  const ranges = Array.from({ length: 7 }, (_, h) => {
    const start = cues.findIndex((c) => c.chapter === h)
    return [start, cues.filter((c) => c.chapter === h).length]
  })
  function enterCurrent() {
    const c = cues[s.at]
    s.entered = true
    c.enter?.()
    if (!c.target) c.action()
    else checkpoint()
  }
  function next() {
    s.at++
    s.elapsed = 0
    enterCurrent()
  }
  function boot() {
    booted = true
    for (const [key, value] of Object.entries(s.flags)) event(key, value)
    if (s.entered) {
      s.stock.forEach((id) => event('stock', id))
      if (s.empty) event('empty', s.empty)
      if (s.actor !== null) api.spawn(s.actor, [...baskets[s.actor]], s.ready)
      if (s.sale) event('sale', copy(s.sale))
    } else enterCurrent()
  }
  const awaiting = (c) => c.target === 'customer' && !s.ready
  function status() {
    const c = cues[s.at],
      hour = c.chapter
    const [start, count] = ranges[hour]
    const minute =
      hour === 6 ? 0 : Math.floor((60 * (s.at - start + (0.95 * s.elapsed) / (s.elapsed + 18))) / count)
    const wait = awaiting(c)
    const objective = wait
      ? t(
          'الزبون يتسوّق • راجع الدفتر عند الصندوق أو انتظر',
          'Customer shopping • Read the log at the till or wait',
        )
      : typeof c.objective === 'function'
        ? c.objective()
        : c.objective
          ? tr(c.objective)
          : ''
    return { hour, minute, objective, target: wait ? null : c.target }
  }
  function use(id) {
    if (!booted) boot()
    if (busy) return true
    if (!id) return false
    const c = cues[s.at]
    if (c.cam && id === c.cam) {
      if (c.lastCam) event('camera', false)
      fx('click')
      next()
      return true
    }
    if (id === c.target && !awaiting(c)) {
      c.action()
      return true
    }
    if (id === 'register' && awaiting(c)) {
      fx('paper')
      reply(S('دفتر المناوبة', 'Shift log'), diary[s.actor], [], () => {
        fx('click')
        checkpoint()
      })
      return true
    }
    if (id === 'entrance') {
      if (s.actor !== null || s.flags.outside || s.sealed) {
        fx('error')
        toast(t('خلّ المدخل مثل ما هو الحين', 'Leave the door as it is for now'))
        return true
      }
      set('locked', !s.flags.locked)
      fx('door')
      toast(s.flags.locked ? t('المدخل مقفل', 'Entrance locked') : t('المدخل مفتوح', 'Entrance unlocked'))
      checkpoint()
      return true
    }
    if (id === 'phone' && mailbox[c.chapter]) {
      fx('click')
      reply(S('آخر رسالة صوتية', 'Last voicemail'), mailbox[c.chapter], [], () => fx('click'))
      return true
    }
    if (id === 'light') {
      if (!s.flags.power) {
        fx('error')
        toast(t('الكهرب مفصولة', 'Power is out'))
        return true
      }
      set('light', !s.flags.light)
      fx('click')
      toast(s.flags.light ? t('الإنارة شغّالة', 'Lights on') : t('الإنارة مطفأة', 'Lights off'))
      checkpoint()
      return true
    }
    if (['terminal', 'register'].includes(id) && ['register', 'terminal'].includes(c.target) && s.sale) {
      mistake()
      return true
    }
    if (s.actor !== null && ['terminal', 'register', 'scan', 'customer', 'receipt'].includes(id)) {
      fx('error')
      toast(status().objective)
      return true
    }
    return false
  }
  return {
    status,
    use,
    tick(dt) {
      if (!booted) boot()
      if (!busy) s.elapsed += dt
    },
    save() {
      return copy({ ...snapshot, elapsed: s.elapsed })
    },
    arrived() {
      if (s.actor === null || s.ready) return
      s.ready = true
      fx('click')
      toast(t('الزبون عند الكاشير', 'Customer at checkout'))
      if (!busy && booted) checkpoint()
    },
  }
}
