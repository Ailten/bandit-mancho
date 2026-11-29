

// ------> Parameters.

let wheelsChars = [  // how many wheel and with what chars into.
    '🍒🍋🍇🍒🔔🍉🍋⭐🍒🍇💎🍋🍉🍒🔔🍇🍋7️⃣🍒🍉',  // wheel 1.
    '🍋🍒🔔🍇🍉⭐🍋🍒💎🍇🍒7️⃣🍉🍋🔔🍒🍇⭐🍋🍉',  // wheel 2.
    '🍇🍉🍒🍋⭐🔔🍇🍒🍉💎🍋🍒7️⃣🍇🔔🍉🍋🍒⭐🍇'   // wheel 3.
];
let gainsRef = [  // all possible gains.
    {combo: '🍒🍒🍒', gain: 2},
    {combo: '🍋🍋🍋', gain: 3},
    {combo: '🍉🍉🍉', gain: 4},
    {combo: '🍇🍇🍇', gain: 5},
    {combo: '🔔🔔🔔', gain: 8},
    {combo: '⭐⭐⭐', gain: 12},
    {combo: '💎💎💎', gain: 25},
    {combo: '7️⃣7️⃣7️⃣', gain: 50}
];
let sizeY = 3;  // how many char it show for the wheel.
let timeSpin = 1.4;  // secondes to end wheel spinning.
let money = 100;  // amount of money (when start).

// ------> global variables.

let domBall, domBarSprit, domWheels, domSpanMoney;  // dom html.
let isSpinning = false;  // bool to know if wheel currently spinning (to know if user is allow to pull bar).
let wheelCharsLenght;  // count of char (ascii emoji) in a wheel chars.

// ------> Start.

window.addEventListener('load', _ => {

    // get base dom elements.
    let domScreen = document.getElementById('screen');
    let domBar = document.getElementById('bar');
    let domMoney = document.getElementById('money');

    // eval amount of chars in wheel.
    wheelCharsLenght = getLengthAsciiChars(wheelsChars[0]);

    // generate wheels dom.
    domWheels = [];
    for(let wheelIndex=0; wheelIndex<wheelsChars.length; wheelIndex++){

        let domWheelContainer = domScreen.appendChild(document.createElement('div'));  // generate container for one wheel.
        domWheelContainer.classList.add('wheel-container');
        domWheelContainer.style.height = `${(sizeY * 100)}px`;
        
        let domWheel = domWheelContainer.appendChild(document.createElement('div'));  // generate wheel.
        domWheel.classList.add('wheel');
        domWheels.push(domWheel);
        domWheel.setAttribute('data-id-wheel', wheelIndex);

        let wheelChars = wheelsChars[wheelIndex];  // get chars for this wheel.
        for(let charIndex=0; charIndex<wheelCharsLenght + sizeY; charIndex++){  // fill the wheel with all char (+ some at end).

            let domChar = domWheel.appendChild(document.createElement('div'));  // generate a char.
            domChar.classList.add('char');
            domChar.setAttribute('data-id-char', charIndex);
            let char = getAsciiChar(wheelChars, charIndex % wheelCharsLenght);  // get the char ascii for this char dom.
            domChar.innerText = char;  // set ascii char.
            domChar.addEventListener('animationend', (evnt) => {  // remove auto animation high-light.
                if(evnt.target.classList.contains('char-high-light'))
                    evnt.target.classList.remove('char-high-light');
            });

        }
    }

    // generate bar.
    domBall = domBar.appendChild(document.createElement('div'));  // generate ball.
    domBall.classList.add('ball');
    domBarSprit = domBar.appendChild(document.createElement('div'));  // generate bar (sprite, only for render).
    domBarSprit.classList.add('bar');
    domBall.addEventListener('click', async _ => {  // add event click (on ball).
        tryPullTheBar();
    });
    domBall.addEventListener('animationend', (evnt) => {  // auto remove anime when end (on ball).
        if(evnt.target.classList.contains('ball-anime'))
            evnt.target.classList.remove('ball-anime');
    });
    domBarSprit.addEventListener('animationend', (evnt) => {  // auto remove anime when end (on bar).
        if(evnt.target.classList.contains('bar-anime'))
            evnt.target.classList.remove('bar-anime');
    });

    // generate money.
    domMoney.innerText = 'money : ';
    domSpanMoney = domMoney.appendChild(document.createElement('span'));
    domSpanMoney.classList.add('money');
    updateMoneyHtml();  // update the money amount into the span html.

});

// ------> func.

// event call when user try to pull the bar.
async function tryPullTheBar(){

    // verify if allow to pull.
    if(isSpinning){
        console.error('user can\'t pull the bar when animation is still running !');
        return;
    }
    isSpinning = true;

    // decrease money.
    editMoney(-1);

    let wheelPosResult = generateRandomResul();  // generate random pos of wheel.

    // launch anime css (ball and bar).
    domBall.classList.add('ball-anime');
    domBarSprit.classList.add('bar-anime');
    domWheels.forEach((domWheel, indexWheel) => {

        domWheel.classList.add('wheel-spin');  // start spin anime.

        domWheel.style.transform = '';  // remove last position.

        let timeWheelSpin = ((indexWheel + 1) / domWheels.length) * timeSpin;  // eval secondes stay spinning.
        setTimeout((domW, wheelPos) => {  // end spin anime.

            if(domW.classList.contains('wheel-spin'))  // remove anime spin class.
                domW.classList.remove('wheel-spin');

            domW.style.transform = `translateY(${(wheelPos * 100 * -1)}px)`;  // set wheel position.

        }, timeWheelSpin * 1000, domWheel, wheelPosResult[indexWheel]);

    });

    // wait end of wheels spin.
    await sleep(timeSpin);

    await checkIfGains(wheelPosResult);

    // re-autorise user to re-spin wheels.
    isSpinning = false;

}

// generate array of random index wheel position.
function generateRandomResul(){
    return Array.apply(
        null, 
        Array(wheelsChars.length)
    ).map(_ => Math.floor(Math.random() * wheelCharsLenght) );
}

// edit amount of money.
function editMoney(amountToEdit){
    money += amountToEdit;
    console.log(`money : ${(amountToEdit>=0? '+':'')}${amountToEdit}`);
    updateMoneyHtml();
}

// update the money value into html element.
function updateMoneyHtml(){
    domSpanMoney.innerText = money;
}

// wait some secondes.
function sleep(secondes) {
    return new Promise(resolve => setTimeout(_ => { resolve(null) }, secondes * 1000));
}

// check if a result spin, give some gains.
async function checkIfGains(wheelPosResult){

    // all chars to check (can be improve, to allow to edit the amount of wheel or sizeY).
    const combosPosToCheck = [
        [0, 0, 0],  // lines.
        [1, 1, 1],
        [2, 2, 2],
        [0, 1, 2],  // diagonals.
        [2, 1, 0]
    ];

    // cast comboPosToCheck into a list of list of object (data to check from wheel).
    let objsToCheck = combosPosToCheck.map((comboPosCheck) => {
        return comboPosCheck.map((charIndex, indexWheel) => {  // map combo to check in objet data.
            let charId = charIndex + wheelPosResult[indexWheel];  // calcul index char (can be overange from wheelChars ref).
            let charIndexAscii = charId % wheelCharsLenght;  // clamp charId to fit in wheelChars ref.
            let charAscii = getAsciiChar(wheelsChars[indexWheel], charIndexAscii);  // get char (ascii emoji).

            let domChar = document.querySelector(`div[data-id-wheel="${indexWheel}"] div[data-id-char="${charId}"]`);  // get dom html char.

            return {
                wheelIndex: indexWheel,
                charIndex: charId,
                charAscii: charAscii,
                domChar: domChar
            };
        });
    });

    // check eatch gain ref, cros eatch combo pos allow to search in.
    for(let gainRef of gainsRef){
        for(let objToCheck of objsToCheck){

            // check if both are full match.
            let isFullMatch = ! objToCheck.map((objCharCheck, indexWheel) => {
                return objCharCheck.charAscii === getAsciiChar(gainRef.combo, indexWheel)
            }).includes(false);

            // if full match, valid gain.
            if(isFullMatch){

                // add anime high-light (to all char dom of the match).
                objToCheck.forEach((objCharCheck) => {
                    objCharCheck.domChar.classList.add('char-high-light');
                });

                // wait end of anime high-light.
                await sleep(0.4);

                // increase money.
                editMoney(gainRef.gain);

            }

        }
    }

}

// ------> chars emoji process.

const segmenter = new Intl.Segmenter('fr', {  // parameter to process emoji in string as single char.
    granularity: 'grapheme'
});

// get a char (count chars as emoji, some emoji can be stock in many char).
function getAsciiChar(str, index = 0){
    return [...segmenter.segment(str)].map(segment => segment.segment)[index];
}

// get length of a string (count chars as emoji).
function getLengthAsciiChars(str){
    return [...segmenter.segment(str)].length;
}