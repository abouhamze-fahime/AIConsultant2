import { published } from "@/content/published";
import { publish } from "./actions";

export async function Editor({ section }: { section: string }) {
  if (process.env.SITE_KNOWLEDGE_DB !== "true") return <p>Enable database publishing after applying the admin migration. See README.</p>;
  const { content, revision } = await published();
  const { business, pricing, links } = content;
  const hours = business.workingHours;
  const rows = section === "services" ? content.services : content.faq;
  return <form action={publish}>
    <input type="hidden" name="section" value={section} />
    <input type="hidden" name="revision" value={revision} />
    <p>Changes go live on the website and public API when published.</p>
    {section === "business" ? <fieldset>
      <legend>Public details</legend>
      <label>Business name<input required name="name" defaultValue={business.name}/></label>
      <label>Email<input type="email" name="email" defaultValue={business.email}/></label>
      <label>Phone<input name="phone" defaultValue={business.phone}/></label>
      <label>Public address<input name="address" defaultValue={business.address}/></label>
      <label>Booking URL<input type="url" pattern="https://.*" name="booking" defaultValue={links.booking}/></label>
      <h3>Vancouver hours</h3>
      <div className="days">{["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map(day =>
        <label key={day}><input type="checkbox" name="days" value={day} defaultChecked={hours.days.some(d => d === day)}/>{day}</label>)}</div>
      <label>Opening<input type="time" required name="start" defaultValue={hours.start}/></label>
      <label>Closing<input type="time" required name="end" defaultValue={hours.end}/></label>
    </fieldset> : section === "pricing" ? <fieldset>
      <legend>Hourly consulting</legend><p>{pricing.note} Leave both fields empty to hide the hourly rate.</p>
      <label>Approximate hourly rate<input name="rate" type="number" step="0.01" min="0.01" defaultValue={pricing.approximateHourlyRate}/></label>
      <label>Currency code<input name="currency" pattern="[A-Za-z]{3}" placeholder="CAD" defaultValue={pricing.currency}/></label>
    </fieldset> : [...rows, null].map((row, i) => <fieldset key={i}>
      <legend>{row ? ("title" in row ? row.title : "Question " + (i+1)) : "Add another (optional)"}</legend>
      {Object.keys(rows[0]).map(key => {
        const val = row ? String(Reflect.get(row, key)) : "";
        return <label key={key}>{key === "id" ? "Stable ID (lowercase, digits and hyphens)" : key}
          {key === "id" ? <input name={key+i} readOnly={!!row} defaultValue={val} pattern="[a-z0-9\-]+"/> :
          <textarea name={key+i} required={!!row} rows={2} maxLength={2000} defaultValue={val}/>}</label>;
      })}
      {row && <label><input type="checkbox" name={"remove-"+i}/> Remove when published</label>}
    </fieldset>)}
    <button className="button">Publish changes</button>
  </form>;
}
