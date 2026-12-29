import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contextualStepLabel} from '../src/contextualPlanning.ts';
import {decisionOptionLabel,fitsStepWindow,requiredTurnout,stepConcernOptions} from '../src/votingRules.ts';

const refs = [
 {id:'meal_1',title:'Ritz Classic Seafood Lunch',location:'Panaji',kind:'food',priority:'soft',route_item:{category:'meal',zone:'z1',end_zone:'z1',mode:'none',minimum_minutes:60,best_time:'any'}},
 {id:'stay_1',title:'Panjim Heritage Inn',location:'Fontainhas',kind:'stay',priority:'soft',route_item:{category:'stay',zone:'z1',end_zone:'z1',mode:'none',minimum_minutes:360,best_time:'any'}},
 {id:'rest_1',title:'Afternoon hotel break',location:'Panaji',kind:'activity',priority:'soft',route_item:{category:'rest',zone:'z1',end_zone:'z1',mode:'none',minimum_minutes:30,best_time:'any'}},
 {id:'visit_day',title:'Fontainhas Heritage Walk',location:'Panaji',kind:'activity',priority:'hard',route_item:{category:'visit',zone:'z1',end_zone:'z1',mode:'none',minimum_minutes:60,best_time:'daytime'}},
 {id:'visit_eve',title:'Mandovi Sunset Cruise',location:'Panaji',kind:'activity',priority:'soft',route_item:{category:'visit',zone:'z1',end_zone:'z1',mode:'none',minimum_minutes:60,best_time:'evening'}},
 {id:'visit_long',title:'Full-Day Dudhsagar Trek',location:'Panaji',kind:'activity',priority:'soft',route_item:{category:'visit',zone:'z1',end_zone:'z1',mode:'none',minimum_minutes:240,best_time:'daytime'}},
 {id:'visit_other_zone',title:'Palolem Kayaking',location:'Canacona',kind:'activity',priority:'soft',route_item:{category:'visit',zone:'z2',end_zone:'z2',mode:'none',minimum_minutes:60,best_time:'daytime'}},
 {id:'transfer_1',title:'Shuttle to South Goa',location:'Panaji',kind:'activity',priority:'hard',route_item:{category:'transfer',zone:'z1',end_zone:'z2',mode:'road',minimum_minutes:90,best_time:'any'}},
];

const routedDoc = {
 start:'2027-01-15T04:30:00Z',
 end:'2027-01-16T12:30:00Z',
 route_version:1,
 route:{time_zone:'Asia/Kolkata',summary:'Test route',assumptions:[],zones:[{id:'z1',city:'Goa',name:'Panaji',latitude:15.49,longitude:73.82},{id:'z2',city:'Goa',name:'Canacona',latitude:15.01,longitude:74.02}],entry_zone:'z1',exit_zone:'z2'},
 refs,
 steps:[],
 unplaced:[],
 cost_paise:100000,
 basis:'gemini_estimate_v1',
};

test('early-close quorum requires strictly more than half of included travellers', () => {
 assert.equal(requiredTurnout(1), 1);
 assert.equal(requiredTurnout(2), 2);
 assert.equal(requiredTurnout(3), 2);
 assert.equal(requiredTurnout(4), 3);
 assert.equal(requiredTurnout(5), 3);
 assert.equal(requiredTurnout(6), 4);
});

test('routed alternative winners drop the rejected restaurant or hotel name while keeping area context', () => {
 const lunch = {id:'step_2',kind:'food',ref:'food',route_ref:'meal_1',time_zone:'Asia/Kolkata',start:'2027-01-15T07:30:00Z',end:'2027-01-15T09:00:00Z',cost_paise:80000,alternatives:[]};
 assert.equal(contextualStepLabel(lunch, refs), 'Ritz Classic Seafood Lunch');
 assert.equal(contextualStepLabel({...lunch, ref:'food_alternative'}, refs), 'Alternative lunch · Panaji');

 const stay = {id:'step_6',kind:'stay',ref:'stay',route_ref:'stay_1',time_zone:'Asia/Kolkata',start:'2027-01-15T16:30:00Z',end:'2027-01-16T03:00:00Z',cost_paise:250000,alternatives:[]};
 assert.equal(contextualStepLabel(stay, refs), 'Panjim Heritage Inn');
 assert.equal(contextualStepLabel({...stay, ref:'stay_alternative'}, refs), 'Alternative stay · Fontainhas');
});

test('step decision option labels remain stable both before and after an alternative wins', () => {
 const fallback = (id) => ({food:'Meal arrangement',food_alternative:'Alternative meal arrangement'}[id] || id);
 const openStep = {id:'step_2',kind:'food',ref:'food',route_ref:'meal_1',time_zone:'Asia/Kolkata',start:'2027-01-15T07:30:00Z',end:'2027-01-15T09:00:00Z',cost_paise:80000,alternatives:[]};
 const openName = decisionOptionLabel(openStep, refs, fallback);
 assert.equal(openName('food'), 'Ritz Classic Seafood Lunch');
 assert.equal(openName('food_alternative'), 'Alternative lunch · Panaji');

 const closedWinnerStep = {...openStep, ref:'food_alternative'};
 const closedName = decisionOptionLabel(closedWinnerStep, refs, fallback);
 assert.equal(closedName('food'), 'Ritz Classic Seafood Lunch');
 assert.equal(closedName('food_alternative'), 'Alternative lunch · Panaji');
});

test('step concern options enforce destination-local best_time, duration, zone continuity and allow rest-to-activity proposals', () => {
 // 10:00–12:00 IST morning slot (04:30–06:30 UTC): daytime fits, evening & 240-min trek & other zone excluded
 const morningRest = {id:'step_3',kind:'rest',ref:'rest',route_ref:'rest_1',time_zone:'Asia/Kolkata',start:'2027-01-15T04:30:00Z',end:'2027-01-15T06:30:00Z',cost_paise:0,alternatives:[]};
 const morningChoices = stepConcernOptions(morningRest, routedDoc, refs).map(o => o.id);
 assert.deepEqual(morningChoices, ['rest_alternative', 'visit_day']);

 // 18:00–20:00 IST evening slot (12:30–14:30 UTC): both daytime (<=21h) and evening (>=17h) 60-min visits in z1 fit
 const eveningVisit = {id:'step_4',kind:'activity',ref:'visit_day',route_ref:'visit_day',time_zone:'Asia/Kolkata',start:'2027-01-15T12:30:00Z',end:'2027-01-15T14:30:00Z',cost_paise:50000,alternatives:[]};
 const eveningChoices = stepConcernOptions(eveningVisit, routedDoc, refs).map(o => o.id);
 assert.deepEqual(eveningChoices, ['rest', 'visit_eve']);

 // Inter-zone transfer with no alternative transfer cannot offer Free time / rest
 const transferStep = {id:'step_5',kind:'activity',ref:'transfer_1',route_ref:'transfer_1',time_zone:'Asia/Kolkata',start:'2027-01-15T09:00:00Z',end:'2027-01-15T11:00:00Z',cost_paise:40000,alternatives:[]};
 assert.deepEqual(stepConcernOptions(transferStep, routedDoc, refs), []);

 // Boundary check on fitsStepWindow
 assert.equal(fitsStepWindow('evening', '2027-01-15T04:30:00Z', '2027-01-15T06:30:00Z', 'Asia/Kolkata'), false);
 assert.equal(fitsStepWindow('evening', '2027-01-15T12:30:00Z', '2027-01-15T14:30:00Z', 'Asia/Kolkata'), true);
});
