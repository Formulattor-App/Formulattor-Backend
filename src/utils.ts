export function ExtractSubject(value: string){
    if(RemoveAccentuation(value).toLowerCase() === "fisica"){
        value = "1";
    }
    else if(RemoveAccentuation(value).toLowerCase() === "quimica"){
        value = "2";
    }
    else if(RemoveAccentuation(value).toLowerCase() === "matematica"){
        value = "3";
    }
    return Number(value);
}

function RemoveAccentuation(string: string) {
    return string.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}