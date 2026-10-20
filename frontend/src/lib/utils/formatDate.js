
export default function UpdateDate(createdAt) {

  const date = new Date(createdAt)
  const now = new Date(); 
  const time = Math.floor((now - date) / 1000);

  const seconds = time % 60;
  const minutes = Math.floor(time / 60) % 60;
  const hours = Math.floor(time / 3600) % 24;
  const days = Math.floor(time / 86400) % 30;
  const months = Math.floor(time / 2592000) % 12;
  const years = Math.floor(time / 31536000);

    if (years >= 1) {
        return `Il y a ${years} an${years > 1 ? "s" : ""}`;
    }

    if (months >= 1) {
        return `Il y a ${months} mois`;
    }

    if (days >= 1) {
        return `Il y a ${days} jour${days > 1 ? "s" : ""}`;
    }

    if (hours >= 1) {
        return `Il y a ${hours} heure${hours > 1 ? "s" : ""}`;
    }

    if (minutes >= 1) {
        return `Il y a ${minutes} min`;
    }

    return `Il y a ${seconds} sec`;
}

export function birthDateFormat(dob) {
    if (!dob) return "";

    let date;

    if (typeof dob === "string") {
        const cleanedDob = dob.replace(" ", "T");
        date = new Date(cleanedDob);
    } else {
        date = new Date(dob);
    }

    if (isNaN(date.getTime())) {
        return ""; 
    }

    return date.toLocaleDateString("en-US", { 
        year: "numeric", 
        month: "long", 
        day: "numeric",
        timeZone: "UTC"
    });
}

export function timeIsZero(date) {
    return (!date || date === "0001-01-01T00:00:00Z" || date.startsWith("0001-01-01"))
}
