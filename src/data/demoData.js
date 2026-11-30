function minutesAgo(mins) {
  return new Date(Date.now() - mins * 60 * 1000).toISOString();
}

function daysAgo(days, hour = 11) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 30, 0, 0);
  return d.toISOString();
}

export function createDemoState() {
  const customers = [
    {
      id: 'cust-ramesh',
      name: 'Ramesh',
      preferredLang: 'hi',
      phone: '',
      createdAt: daysAgo(12),
    },
    {
      id: 'cust-sita',
      name: 'Sita',
      preferredLang: 'hi',
      phone: '',
      createdAt: daysAgo(10),
    },
    {
      id: 'cust-mahesh',
      name: 'Mahesh',
      preferredLang: 'kn',
      phone: '',
      createdAt: daysAgo(9),
    },
    {
      id: 'cust-lakshmi',
      name: 'Lakshmi',
      preferredLang: 'kn',
      phone: '',
      createdAt: daysAgo(7),
    },
    {
      id: 'cust-imran',
      name: 'Imran',
      preferredLang: 'en',
      phone: '',
      createdAt: daysAgo(5),
    },
  ];

  // Balances:
  // Ramesh: +450 +200 -150 = 500 owed
  // Sita: +300 -150 = 150 owed
  // Mahesh: +850 +150 -200 = 800 owed
  // Lakshmi: +240 -240 = 0 settled
  // Imran: +380 +120 = 500 owed -> make Imran 350 so ordering is clearly distinct: Mahesh 800, Ramesh 500, Imran 350, Sita 150, Lakshmi 0
  const transactions = [
    {
      id: 'tx-1',
      customerId: 'cust-mahesh',
      customerName: 'Mahesh',
      type: 'credit',
      amount: 650,
      note: 'Rice, dal & cooking oil',
      createdAt: daysAgo(3, 10),
    },
    {
      id: 'tx-2',
      customerId: 'cust-ramesh',
      customerName: 'Ramesh',
      type: 'credit',
      amount: 450,
      note: 'Monthly ration items',
      createdAt: daysAgo(2, 16),
    },
    {
      id: 'tx-3',
      customerId: 'cust-lakshmi',
      customerName: 'Lakshmi',
      type: 'credit',
      amount: 240,
      note: 'Milk, sugar & tea',
      createdAt: daysAgo(2, 9),
    },
    {
      id: 'tx-4',
      customerId: 'cust-sita',
      customerName: 'Sita',
      type: 'credit',
      amount: 300,
      note: 'Atta & spices',
      createdAt: daysAgo(1, 18),
    },
    {
      id: 'tx-5',
      customerId: 'cust-imran',
      customerName: 'Imran',
      type: 'credit',
      amount: 350,
      note: 'Snacks & cold drinks',
      createdAt: daysAgo(1, 14),
    },
    // Today's transactions so Home & Daily Summary are rich right away
    {
      id: 'tx-6',
      customerId: 'cust-lakshmi',
      customerName: 'Lakshmi',
      type: 'payment',
      amount: 240,
      note: 'UPI payment',
      createdAt: minutesAgo(140),
    },
    {
      id: 'tx-7',
      customerId: 'cust-mahesh',
      customerName: 'Mahesh',
      type: 'credit',
      amount: 150,
      note: 'Biscuits & soap',
      createdAt: minutesAgo(95),
    },
    {
      id: 'tx-8',
      customerId: 'cust-ramesh',
      customerName: 'Ramesh',
      type: 'credit',
      amount: 50,
      note: 'Bread & eggs',
      createdAt: minutesAgo(45),
    },
    {
      id: 'tx-9',
      customerId: 'cust-sita',
      customerName: 'Sita',
      type: 'payment',
      amount: 150,
      note: 'Cash received',
      createdAt: minutesAgo(20),
    },
  ];

  return {
    customers,
    transactions,
  };
}
