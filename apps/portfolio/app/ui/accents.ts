/** Accent colours offered in the dock. Each has a tuned value for dark and light mode. */
export const accents=[
  {id:'ocean',label:'Ocean',dark:'#5aa9d6',light:'#1d6fa0'},
  {id:'blue',label:'Blue',dark:'#7b8cff',light:'#3346e0'},
  {id:'violet',label:'Violet',dark:'#a78bfa',light:'#6a3fd2'},
  {id:'rose',label:'Rose',dark:'#f2789b',light:'#b8325f'},
  {id:'orange',label:'Orange',dark:'#f08a5d',light:'#c0401c'},
  {id:'purple',label:'Purple',dark:'#d47fe0',light:'#8e2f9a'},
  {id:'amber',label:'Amber',dark:'#e0b04a',light:'#86620f'},
  {id:'green',label:'Green',dark:'#5cc98a',light:'#2c7a47'},
  {id:'teal',label:'Teal',dark:'#3cc2bd',light:'#0f6e6e'},
  {id:'ink',label:'Ink',dark:'#efede8',light:'#1b1b1a'},
] as const;
export type AccentId=typeof accents[number]['id'];
export const defaultAccent:AccentId='blue';
