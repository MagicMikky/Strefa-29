import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("English pages and language switch retain booking parameters", async ({ page }) => {
  await page.goto("/en/rezerwacja?gracze=12#calendar");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("button", {name:"Essential only",exact:true}).click();
  await expect(page.getByLabel("Number of players in your group")).toHaveValue("12");
  await page.locator(".language-switch summary").click();
  await page.getByRole("link",{name:"PL Polski",exact:true}).click();
  await expect(page).toHaveURL(/\/rezerwacja\?gracze=12#calendar$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pl");
  await page.locator(".language-switch summary").click();
  await page.getByRole("link",{name:"EN English",exact:true}).click();
  await expect(page).toHaveURL(/\/en\/rezerwacja\?gracze=12#calendar$/);
  await expect(page.getByLabel("Number of players in your group")).toHaveValue("12");
});
test("English navigation and account are localized", async ({page})=>{
  await page.goto("/en/konto/logowanie");
  await page.getByRole("button", {name:"Essential only",exact:true}).click();
  await expect(page.getByLabel("Username or email")).toBeVisible();
  await expect(page.getByLabel("Password",{exact:true})).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href",/\/en\/konto\/logowanie$/);
  const result=await new AxeBuilder({page}).analyze();
  expect(result.violations.filter(v=>["serious","critical"].includes(v.impact??""))).toEqual([]);
});
test("English header fits narrow screens",async({page})=>{
  for(const width of [320,375,768,1280,1440]){
    await page.setViewportSize({width,height:900});
    await page.goto("/en");
    await expect(page.locator(".language-switch summary")).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});


test("English booking retains consent requirements and translates server feedback",async({page})=>{
 const date=new Date();date.setUTCMonth(date.getUTCMonth()+2,12);const day=date.toISOString().slice(0,10);
 await page.goto(`/en/rezerwacja?data=${day}&gracze=12`);
 await page.getByRole("button",{name:"Essential only",exact:true}).click();
 await page.getByRole("button",{name:"Book this slot",exact:true}).first().click();
 const form=page.locator('.online-booking-form');
 await form.getByLabel("Contact name",{exact:true}).fill("Test English");
 await form.getByLabel("Phone",{exact:true}).fill("500600700");
 await form.getByLabel("Confirmation email address",{exact:true}).fill("english@example.test");
 await expect(form.getByRole('link',{name:/PDF, Polish original/})).toHaveCount(2);
 for(const checkbox of await form.getByRole('checkbox').all()){await expect(checkbox).toHaveAttribute('required','');await checkbox.check();}
 await page.route('**/api/bookings',async route=>{
  const payload=route.request().postDataJSON();expect(payload.players).toBe(12);expect(payload.date).toBe(day);expect(payload.rentalRulesAccepted).toBe(true);
  await route.fulfill({status:422,json:{ok:false,message:'Popraw zaznaczone pola.',fieldErrors:{phone:'Podaj poprawny numer telefonu.'}}});
 });
 await form.getByRole('button',{name:'Book a slot',exact:true}).click();
 await expect(form.getByText('Please correct the highlighted fields.',{exact:true})).toBeVisible();
 await expect(form.getByText('Enter a valid phone number.',{exact:true})).toBeVisible();
});
