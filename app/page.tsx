"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const homes = [
  { theme: "cakes", image: "jar" },
  { theme: "fruchoco", image: "hero" },
  { theme: "orchard", image: "orchard" },
  { theme: "bakery", image: "bakery" },
];

function currentHome() {
  return homes.findIndex((_, index) => location.hash === "#home-" + (index + 1)) + 1 || 1;
}

function subscribeToHome(change: () => void) {
  window.addEventListener("hashchange", change);
  return () => window.removeEventListener("hashchange", change);
}

function NavDropdown({ title, home, onSelect }: {
  title: "Home" | "Shop";
  home: number;
  onSelect: (destination?: string) => void;
}) {
  const dropdown = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function dismiss(event: Event) {
      const element = dropdown.current;
      if (element?.open && !element.contains(event.target as Node)) element.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);

  function close() {
    if (dropdown.current) {
      dropdown.current.open = false;
      dropdown.current.querySelector("summary")?.focus();
    }
  }
  return (
    <details className="nav-drop" ref={dropdown} onKeyDown={event => {
      if (event.key === "Escape" && event.currentTarget.open) {
        event.preventDefault();
        close();
      }
    }}>
      <summary className={title === "Home" ? "active" : undefined}>
        {title}
        <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16">
          <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
      </summary>
      <div className="nav-options">
        {title === "Shop" ? <>
          {menu.map(([category], i) => (
            <button key={category} onClick={() => { close(); onSelect(category); }}>
              <span className="nav-image" style={{backgroundImage: "url(/"+i+".webp)"}}/>
              {category}
            </button>
          ))}
          <button className="all-products" onClick={() => { close(); onSelect("Our Menu"); }}>
            All desserts <Icon name="Arrow"/>
          </button>
        </> : homes.map(({ image }, index) => (
          <a key={image} href={"#home-" + (index + 1)}
            aria-current={index + 1 === home ? "page" : undefined}
            onClick={() => {
              close();
              onSelect();
              window.scrollTo(0, 0);
            }}>
            <span className="nav-image" style={{backgroundImage: "url(/" + image + ".webp)"}}/>
            Home {index + 1}
          </a>
        ))}
      </div>
    </details>
  );
}

const menu = [
  ["FruChoco", "Strawberry FruChoco", 249, "Fresh strawberries covered in silky milk chocolate."],
  ["Brownies", "Fudge Brownie", 129, "A crackly top with a soft, rich chocolate centre."],
  ["Jar Cakes", "Chocolate Cream Jar", 199, "Chocolate sponge layered with vanilla cream and ganache."],
  ["Cookies", "Chocolate Chunk Cookie", 99, "Golden edges, a chewy centre and generous chocolate chunks."],
  ["Thickshakes", "Chocolate Thickshake", 229, "Chocolate ice cream blended thick and topped with whipped cream."],
  ["Milkshakes", "Strawberry Milkshake", 179, "A creamy blend of strawberries, chilled milk and vanilla ice cream."],
] as const;

const paths = {
  Search:"M17 17l5 5 M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  Wishlist:"M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z",
  Bag:"M4 7h16l1 15H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3",
  Arrow:"M3 12h18m-7-7 7 7-7 7",
  Location:"M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  Menu:"M2 5h20M2 12h20M2 19h20",
  Truck:"M2 17V5h12v12H8m6-9h5l3 5v4h-2m-6 0h2M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
};
function Icon({name}:{name:keyof typeof paths}) {
  return <svg aria-hidden width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}

export default function Home() {
  const home = useSyncExternalStore(subscribeToHome, currentHome, () => 1);
  const second = home === 2;
  const showJar = second || home === 3;
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState("");
  const [query, setQuery] = useState("");
  const [saved, save] = useState<number[]>([]);
  const [bag, update] = useState(menu.map(()=>0));
  const [pickup, choose] = useState(false);
  function open(name:string) {
    setQuery("");
    setPanel(name);
  }
  useEffect(()=>{
    if(panel) dialog.current?.showModal();
    else dialog.current?.close();
    dialog.current?.scrollTo(0,0);
  },[panel]);
  function change(i:number, by:number) {
    update(old=>old.map((n,j)=>j===i?Math.max(0,n+by):n));
  }
  const count = bag.reduce((a,b)=>a+b,0);
  const total = bag.reduce((sum,n,i)=>sum+n*menu[i][2],0);
  const items = menu.map((_,i)=>i).filter(i=>{
    if(panel==="Bag") return bag[i]>0;
    if(panel==="Wishlist") return saved.includes(i);
    if(panel==="Search") return menu[i].join(" ").toLowerCase().includes(query.trim().toLowerCase());
    return panel==="Our Menu" || menu[i][0]===panel;
  });
  const feature = showJar ? menu[2] : menu[0];
  function productActions(i: number) {
    const name = menu[i][1];
    return (
      <div className="actions">
        {bag[i]?<><button aria-label={"Remove one "+name} onClick={()=>change(i,-1)}>−</button>{bag[i]}<button aria-label={"Add one "+name} onClick={()=>change(i,1)}>+</button></>:<button onClick={()=>change(i,1)}>Add to bag</button>}
        <button aria-label={"Save "+name} aria-pressed={saved.includes(i)} onClick={()=>save(saved.includes(i)?saved.filter(j=>j!==i):[...saved,i])}><Icon name="Wishlist"/></button>
      </div>
    );
  }
  const dropdowns = (["Home", "Shop"] as const).map(title => (
    <NavDropdown key={title} title={title} home={home}
      onSelect={destination => open(destination ?? "")}/>
  ));
  const logo = <a href={"#home-" + home} onClick={()=>window.scrollTo(0,0)} className="logo" aria-label="Addicted to Sugar home" />;
  return <>
    <div className="notice">
      <Icon name="Truck"/>
      <strong>Free delivery up to 3 km</strong>
      <span>Pickup available</span>
    </div>
    <header>
      <button className="mobile" aria-label="Menu" onClick={()=>open("Menu")}><Icon name="Menu"/></button>
      {logo}
      <nav>{dropdowns}<button onClick={()=>open("FruChoco")}>FruChoco</button><button onClick={()=>open("Our Story")}>Our Story</button></nav>
      <div className="tools"><button className="location" onClick={()=>open("Delivery & Pickup")}><Icon name="Location"/>Hyderabad</button>
        {(["Search","Wishlist","Bag"] as const).map(name=><button key={name} aria-label={name} onClick={()=>open(name)}><Icon name={name}/>{name==="Bag" && <small>{count}</small>}</button>)}
      </div>
    </header>
    <main className={homes[home - 1].theme}>
      {home === 4 ? (
        <section className="bakery-hero">
          <div className="edition">Addicted to Sugar · Hyderabad</div>
          <h1>Brownies <i>&amp;</i><br/> Cookies</h1>
          <p>Fudgy centres, crisp edges and plenty of chocolate.</p>
          <div className="bake-links">
            <button onClick={() => open("Brownies")}>Shop brownies</button>
            <button onClick={() => open("Cookies")}>Shop cookies</button>
          </div>
        </section>
      ) : home === 3 ? (
        <section className="orchard-hero">
          <div className="orchard-photo" role="img" aria-label="Fresh strawberries and mango with melted chocolate" />
          <div>
            <div className="edition">✦ &nbsp; Signature FruChoco</div>
            <h1>Fruit meets<br/><i>chocolate.</i></h1>
            <p>Fresh fruit, a generous pour of milk chocolate and a spoon for every last drop.</p>
            <button className="cta" onClick={() => open("FruChoco")}>Shop FruChoco <Icon name="Arrow"/></button>
          </div>
        </section>
      ) : second ? (
        <section className="hero">
          <div>
            <div className="label">Signature FruChoco</div>
            <h1>Fresh fruit.<br/><em>Pure indulgence.</em></h1>
            <p>Juicy strawberries drenched in rich, melted chocolate. Made fresh to order in Hyderabad.</p>
            <button className="cta" onClick={()=>open("FruChoco")}>Shop FruChoco <Icon name="Arrow"/></button>
          </div>
        </section>
      ) : (
      <section className="hero">
        <div className="copy">
          <div className="label">Addicted to Sugar</div>
          <h1>Jar Cakes<em>made with love</em></h1>
          <p>Layers of chocolate sponge, silky cream and rich ganache, made fresh in Hyderabad.</p>
          <div className="choices">
            <button className="cta" onClick={()=>open("Jar Cakes")}>Shop Jar Cakes <Icon name="Arrow"/></button>
            <button className="cta discover" onClick={()=>open("FruChoco")}>Discover FruChoco</button>
          </div>
        </div>
        <div className="jar" role="img" aria-label="Chocolate and cream jar cake topped with chocolate curls">
          <svg viewBox="0 0 600 400" aria-hidden="true">
            <path fill="#532509" d="M265 7C45 29 50 309 180 360C14 301 44 12 265 7"/>
            <path fill="none" stroke="#a26730" strokeWidth="1.3" d="M440 50Q505 108 498 206"/>
            <g fill="#995a21">
              <circle cx="361" cy="11" r="4"/><circle cx="389" cy="19" r="3.6"/><circle cx="415" cy="31" r="3.2"/>
              {[ [473,56,1],[516,170,0.75],[476,215,1.5],[85,90,0.65] ].map(([x,y,s])=><path key={x} transform={"translate("+x+" "+y+") scale("+s+")"} d="M0-18Q1 0 17 0Q1 1 0 18Q-1 1-17 0Q-1-1 0-18"/>)}
            </g>
          </svg>
        </div>
      </section>
      )}
      <section className="categories" id="categories">
        <h2>{home === 3 ? "Find your favourite" : home === 4 ? "The dessert menu" : "Shop by Category"}</h2>
        <div className="grid">{menu.map(([category],i)=><button key={category} onClick={()=>open(category)}><span className="photo" style={{backgroundImage:"url(/"+i+".webp)"}}/>{category}</button>)}</div>
      </section>
      <section className="spotlight">
        <div className="feature-photo" role="img" aria-label={feature[1]} />
        <div className="feature-copy">
          <div className="label">From our kitchen</div>
          <h2>{feature[1]}</h2>
          <p>{showJar
            ? "A spoonful of vanilla cream, soft chocolate sponge and a glossy layer of ganache. Dig all the way down for a taste of every layer."
            : "Sweet, tangy strawberries meet a warm pour of milk chocolate. We make each cup to order so the fruit stays juicy and the chocolate stays silky."}</p>
          <button className="cta" onClick={()=>open(feature[0])}>
            Shop {feature[0]} · ₹{feature[2]} <Icon name="Arrow"/>
          </button>
        </div>
      </section>

      <section className="picks">
        <h2>{home === 4 ? "Bakes & shakes" : "Bakes & Shakes"}</h2>
        <div className="pick-list">
          {[1, 3, 4, 5].map(i => {
            const [category, name, price, description] = menu[i];
            return (
              <div className="pick" key={category}>
                <button className="pick-detail" onClick={()=>open(category)}>
                  <span style={{backgroundImage:"url(/pick-"+i+".webp)"}} />
                  {name}
                </button>
                <p>{description}</p>
                <strong>₹{price}</strong>
                {productActions(i)}
              </div>
            );
          })}
        </div>
        <button className="full-menu" onClick={()=>open(count ? "Bag" : "Our Menu")}>
          {count ? "View bag ("+count+")" : "Explore all desserts"} <Icon name="Arrow"/>
        </button>
      </section>

      <section className="delivery">
        <div>
          <div className="label">Hyderabad</div>
          <h2>Delivery &amp; Pickup</h2>
          <p>Choose how you’d like to get your desserts.</p>
        </div>
        <div className="answers">
          <details open>
            <summary>Where is delivery free?</summary>
            <p>Delivery is free within 3 km of our Hyderabad kitchen. Beyond that radius, we currently offer pickup only.</p>
          </details>
          <details>
            <summary>How do I choose pickup?</summary>
            <p>Add a dessert, open your bag and select Pickup. You can switch back to Delivery in the same place.</p>
            <button className="fruit" onClick={()=>open(count ? "Bag" : "Our Menu")}>{count ? "Open my bag" : "Browse the menu"}</button>
          </details>
          <details>
            <summary>Can I place an order today?</summary>
            <p>This is a preview. You can build a bag and save favourites. Address checks, payments and order placement are currently disabled.</p>
          </details>
        </div>
      </section>
    </main>
    <footer>
      <div className="footer-main">
        {logo}
        <section className="footer-shop">
          <h2>Shop desserts</h2>
          <div>
            {menu.map(([category]) => (
              <button key={category} onClick={() => open(category)}>{category}</button>
            ))}
          </div>
        </section>
        <section>
          <h2>Explore</h2>
          <button onClick={() => open("Our Story")}>Our story</button>
          <button onClick={() => open("Wishlist")}>Wishlist</button>
          <button onClick={() => open("Bag")}>Shopping bag</button>
        </section>
        <section className="footer-local">
          <h2><Icon name="Location"/>Hyderabad</h2>
          <p>Free delivery within 3 km.<br/>Pickup available at our kitchen.</p>
          <button onClick={() => open("Delivery & Pickup")}>
            Delivery &amp; pickup <Icon name="Arrow"/>
          </button>
        </section>
      </div>
      <div className="footer-base">
        <span>© Addicted to Sugar</span>
        <button onClick={() => window.scrollTo({top: 0})}>
          Back to top <Icon name="Arrow"/>
        </button>
      </div>
    </footer>
    {count > 0 && (
      <button className="mobile-bag" onClick={() => open("Bag")}>
        <Icon name="Bag"/> View bag ({count})
        <strong>₹{total}</strong>
        <Icon name="Arrow"/>
      </button>
    )}
    <dialog aria-labelledby="panel-title" ref={dialog} onClose={()=>setPanel("")} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <article>
        <button className="close" aria-label="Close" onClick={()=>dialog.current?.close()}>×</button>
        <h3 id="panel-title">{panel==="Bag"?"Your bag":panel}</h3>
        {panel==="Menu" && <div className="mobile-links">{dropdowns}</div>}
        {panel==="Search" && <input autoFocus type="search" placeholder="Search desserts…" value={query} onChange={e=>setQuery(e.target.value)}/>}
        {panel==="Menu" && ["FruChoco","Our Story","Delivery & Pickup"].map(n=><button className="link" key={n} onClick={()=>open(n)}>{n} →</button>)}
        {panel==="Our Story" && <p>Addicted to Sugar is a Hyderabad dessert brand. Our signature FruChoco pairs the bright tang of fresh fruit with warm, flowing chocolate. Explore our brownies, cookies, jar cakes and shakes for more ways to indulge.</p>}
        {panel==="Delivery & Pickup" && <p>We offer free delivery within 3 km of our Hyderabad kitchen. Outside this area, please choose pickup. Address checks will be available when online ordering opens.</p>}
        {items.map(i=>{
          const [,name,price,description]=menu[i];
          return <div key={i} className="item">
            <span className="photo" style={{backgroundImage:"url(/"+i+".webp)"}}/>
            <div><strong>{name}</strong><p>{description}</p>₹{price}
              {productActions(i)}
            </div>
          </div>
        })}
        {!items.length && ["Bag","Wishlist","Search"].includes(panel) && <p>{panel==="Search"?"No matching desserts.":panel==="Bag"?"Your bag is empty.":"Tap a heart to save your favourites."}</p>}
        {panel==="Bag" && count>0 && <>
          <strong>Total ₹{total}</strong>
          <div className="actions">{["Delivery","Pickup"].map((n,i)=><button key={n} aria-pressed={pickup===!!i} onClick={()=>choose(!!i)}>{n}</button>)}</div>
          <p>{pickup?"Pickup in Hyderabad":"Free delivery within 3 km"} · Preview only. Orders and payments are disabled.</p>
        </>}
        {count>0 && panel!=="Bag" && <button className="cta" onClick={()=>open("Bag")}>View bag ({count}) →</button>}
        {panel!=="Our Menu" && panel!=="Menu" && <button className="link" onClick={()=>open("Our Menu")}>Explore all desserts →</button>}
      </article>
    </dialog>
  </>;
}






