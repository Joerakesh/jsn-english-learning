export default function PageIntro({label,title,description}: {label?:string;title:string;description:string}) {
  return <header className="page-intro section-rule"><div className="site-container">{label&&<p className="section-kicker">{label}</p>}<h1 className="page-title">{title}</h1><p className="lede">{description}</p></div></header>;
}
