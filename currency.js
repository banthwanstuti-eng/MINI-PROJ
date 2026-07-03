function convert(){

    let amount = Number(document.getElementById("amount").value);
    let from = document.getElementById("from").value;
    let to = document.getElementById("to").value;
    let result = document.getElementById("result");

    if(amount<=0){
        result.innerHTML="Enter a valid amount";
        return;
    }

    const rate={
        INR:1,
        USD:86,
        EUR:100,
        GBP:116
    };

    let inr = amount * rate[from];
    let converted = inr / rate[to];

    result.innerHTML =
    amount+" "+from+" = "+converted.toFixed(2)+" "+to;
}