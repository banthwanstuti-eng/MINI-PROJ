let balance = 5000;

function updateBalance(){
    document.getElementById("balance").innerHTML = balance;
}

function deposit(){

    let amount = Number(document.getElementById("amount").value);

    if(amount<=0){
        message.innerHTML="Enter a valid amount";
        return;
    }

    balance += amount;
    updateBalance();

    message.innerHTML="₹"+amount+" Deposited Successfully";
    amount.value="";
}

function withdraw(){

    let amount = Number(document.getElementById("amount").value);

    if(amount<=0){
        message.innerHTML="Enter a valid amount";
        return;
    }

    if(amount>balance){
        message.innerHTML="Insufficient Balance";
        return;
    }

    balance -= amount;
    updateBalance();

    message.innerHTML="₹"+amount+" Withdrawn Successfully";
}