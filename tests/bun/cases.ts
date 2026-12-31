/** Small components with what they are given; the others they use are in `cases`. */
export const CASES: Record<string, [source: string, props?: object]> = {
	nbspOnly: ['<p>&nbsp;</p>'],
	nbspCell: [
		'<table><tbody><tr><td>&nbsp;</td><td>1</td></tr></tbody></table>'
	],
	nbspEdge: ['<b>a</b>&nbsp;<i>b</i>'],
	nbspStart: ['<p>&nbsp;<b>x</b></p>'],
	emsp: ['<p>&emsp;</p>'],
	condInText: [
		'<script>let {on,extra} = $props();</script><p class="btn {on ? extra : \'\'}">x</p>',
		{
			on: true
		}
	],
	andInText: [
		'<script>let {on} = $props();</script><p class="btn {on && \'x\'}">x</p>',
		{
			on: true
		}
	],
	orInText: [
		'<script>let {a,b} = $props();</script><p title="t {a || b}">x</p>',
		{
			b: 1
		}
	],
	ifTernary: [
		'<script>let {a,b,c} = $props();</script><p>{#if a ? b : c}YES{:else}NO{/if}</p>',
		{
			a: true,
			b: false,
			c: true
		}
	],
	ifTernary2: [
		'<script>let {a,b,c} = $props();</script><p>{#if a ? b : c}YES{:else}NO{/if}</p>',
		{
			a: true,
			b: true,
			c: true
		}
	],
	ifArrow: ['{#if () => 1}yes{/if}{#if 1 ?? 2}q{/if}'],
	dollarBrace: ["<code>${'{'}1+1}</code>"],
	dollarBrace2: ["<code>${'{'}name}</code>"],
	dollarEnt: ['<code>$&#123;name}</code>'],
	dollarExpr: [
		'<script>let {n} = $props();</script><p>${n}</p>',
		{
			n: 3
		}
	],
	backslash: ['<p>\\n `x` \\`</p>'],
	hiddenUntil: ['<div hidden="until-found">x</div>'],
	hiddenUntilD: [
		'<script>let {h} = $props();</script><div hidden={h}>x</div>',
		{
			h: 'until-found'
		}
	],
	hiddenSpread: [
		'<script>let {h} = $props();</script><div {...h}>x</div>',
		{
			h: {
				hidden: 'until-found'
			}
		}
	],
	translateNo: ['<p translate={false}>x</p>'],
	translateD: [
		'<script>let {t} = $props();</script><p translate={t}>x</p>',
		{
			t: false
		}
	],
	translateYes: [
		'<script>let {t} = $props();</script><p translate={t}>x</p>',
		{
			t: true
		}
	],
	classSpread: [
		"<script>let {o} = $props();</script><p class={['a', ...o]}>x</p>",
		{
			o: ['b', 'c']
		}
	],
	classEmptyArr: ['<p class={[]}>x</p>'],
	classTrue: [
		"<script>let {o} = $props();</script><p class={['a', true, o && true]}>x</p>",
		{
			o: 1
		}
	],
	classHole: ["<p class={['a',,'b']}>x</p>"],
	classNull: [
		'<script>let {c} = $props();</script><p class={c}>x</p>',
		{
			c: null
		}
	],
	classEmpty: ['<p class="">x</p>'],
	classFalse: ['<p class={false}>x</p>'],
	classFalseD: [
		'<script>let {c} = $props();</script><p class={c}>x</p>',
		{
			c: false
		}
	],
	classTrueD: [
		'<script>let {c} = $props();</script><p class={c}>x</p>',
		{
			c: true
		}
	],
	classZero: [
		'<script>let {c} = $props();</script><p class={c}>x</p>',
		{
			c: 0
		}
	],
	classEmptyD: [
		'<script>let {c} = $props();</script><p class={c}>x</p>',
		{
			c: ''
		}
	],
	classNaN: [
		'<script>let {c} = $props();</script><p class={c}>x</p>',
		{ c: NaN }
	],
	classObj: [
		'<script>let {c} = $props();</script><p class={{a:c, "b c":!c, d:true}}>x</p>',
		{
			c: 1
		}
	],
	classNested: [
		"<script>let {c} = $props();</script><p class={['x',[c,{y:c}],5]}>x</p>",
		{
			c: 'q'
		}
	],
	classTpl: [
		"<script>let {c} = $props();</script><p class={['x',`a-${c}`, c && `b-${c}`]}>x</p>",
		{
			c: undefined
		}
	],
	classDirective: [
		'<script>let {c} = $props();</script><p class="a {c}" class:c class:d={!c}>x</p>',
		{
			c: 'zz'
		}
	],
	classDirRemove2: ['<p class="a b" class:a={false}>x</p>'],
	styleEmpty: ['<p style="">x</p>'],
	styleD: [
		'<script>let {s} = $props();</script><p style={s}>x</p>',
		{
			s: 'color: red'
		}
	],
	styleNull: [
		'<script>let {s} = $props();</script><p style={s}>x</p>',
		{
			s: null
		}
	],
	styleFalse: [
		'<script>let {s} = $props();</script><p style={s}>x</p>',
		{
			s: false
		}
	],
	styleDir: [
		'<script>let {s} = $props();</script><p style="color: red; width: {s}px" style:color={s} style:--a="b">x</p>',
		{
			s: 4
		}
	],
	styleImp: ['<p style="color: red !important" style:color="blue">x</p>'],
	styleDirFalse: [
		'<script>let {s} = $props();</script><p style:color={s}>x</p>',
		{
			s: false
		}
	],
	styleDirZero: [
		'<script>let {s} = $props();</script><p style:margin={s}>x</p>',
		{
			s: 0
		}
	],
	styleDirText: [
		'<script>let {s} = $props();</script><p style:margin="{s}px 2px">x</p>',
		{
			s: 0
		}
	],
	styleComment: [
		'<script>let {s} = $props();</script><p style="/* x; */ color: red; background: url(a;b)" style:color={s}>x</p>',
		{
			s: 'blue'
		}
	],
	attrFalse: [
		'<script>let {v} = $props();</script><p data-a={v} aria-hidden={v} draggable={v} contenteditable={v}>x</p>',
		{
			v: false
		}
	],
	attrTrue: [
		'<script>let {v} = $props();</script><p data-a={v} aria-hidden={v} title={v}>x</p>',
		{
			v: true
		}
	],
	attrZero: [
		'<script>let {v} = $props();</script><p data-a={v} title={v}>x</p>',
		{
			v: 0
		}
	],
	attrNaN: [
		'<script>let {v} = $props();</script><p data-a={v}>x</p>',
		{ v: NaN }
	],
	attrEmpty: [
		'<script>let {v} = $props();</script><p data-a={v} title="">x</p>',
		{
			v: ''
		}
	],
	attrKnown: [
		'<p data-a={null} data-b={undefined} data-c={false} data-d={true} data-e={0} data-f>x</p>'
	],
	attrObj: [
		'<script>let {v} = $props();</script><p data-a={v}>x</p>',
		{
			v: {}
		}
	],
	attrSym: ['<p data-a="{1}{null}{undefined}">x</p>'],
	boolText: [
		'<button disabled="false">x</button><input checked="checked" required="" readonly={""}>'
	],
	boolD: [
		'<script>let {v} = $props();</script><button disabled={v} inert={v}>x</button><video muted={v} autoplay={v} loop controls></video>',
		{
			v: ''
		}
	],
	details: ['<details open="">x</details>'],
	download: [
		'<script>let {v} = $props();</script><a download={v} href="/">x</a>',
		{
			v: true
		}
	],
	input: [
		'<script>let {v} = $props();</script><input value={v} maxlength={v}>',
		{
			v: 0
		}
	],
	inputNull: [
		'<script>let {v} = $props();</script><input value={v}>',
		{
			v: null
		}
	],
	defVal: [
		'<input defaultValue="x"><input type="checkbox" defaultChecked={true}>'
	],
	defValSpread: [
		'<script>let {r} = $props();</script><input {...r}>',
		{
			r: {
				defaultValue: 'x',
				defaultChecked: true
			}
		}
	],
	selNum: [
		'<script>let {r} = $props();</script><select value={r}><option value={1}>a</option><option value="1">b</option></select>',
		{
			r: 1
		}
	],
	selNull: [
		'<script>let {r} = $props();</script><select value={r}><option value={null}>a</option><option value="1">b</option></select>',
		{
			r: null
		}
	],
	selUndef: [
		'<script>let {r} = $props();</script><select value={r}><option value={undefined}>a</option><option value="1">b</option></select>'
	],
	selNone: [
		'<select><option value="a" selected>a</option><option value="b">b</option></select>'
	],
	selOptgroup: [
		'<script>let {r} = $props();</script><select value={r}><optgroup label="g"><option value="a">a</option><option value="b">b</option></optgroup></select>',
		{
			r: 'b'
		}
	],
	selBoth: [
		'<script>let {r} = $props();</script><select value={r}><option value="a" selected>a</option><option value="b">b</option></select>',
		{
			r: 'b'
		}
	],
	taSpread: [
		'<script>let {r} = $props();</script><textarea {...r}></textarea>',
		{
			r: {
				value: 'hello'
			}
		}
	],
	taChild: [
		'<script>let {r} = $props();</script><textarea>a {r}</textarea>',
		{
			r: '<b>'
		}
	],
	taNl: [
		'<script>let {r} = $props();</script><textarea value={r}></textarea>',
		{
			r: '\nhello'
		}
	],
	taStatic: ['<textarea>\n  a\n</textarea>'],
	taNull: [
		'<script>let {r} = $props();</script><textarea value={r}></textarea>',
		{
			r: null
		}
	],
	taStaticValue: ['<textarea value="x"></textarea>'],
	inSpread: [
		'<script>let {r} = $props();</script><input type="checkbox" {...r}>',
		{
			r: {
				checked: true,
				value: 'q',
				disabled: false,
				READONLY: true
			}
		}
	],
	pre: ['<pre>\nabc\n  def</pre>'],
	pre2: ['<pre>\n\nabc</pre>'],
	preD: [
		'<script>let {t} = $props();</script><pre>{t}</pre>',
		{
			t: '\nabc'
		}
	],
	preEl: ['<pre>  <b> a </b>  <i>b</i>\n</pre>'],
	preIf: [
		'<script>let {t} = $props();</script><pre>{#if t}  a  {/if}  b</pre>',
		{
			t: 1
		}
	],
	preKid: [
		'<script>let {t} = $props();</script><pre>  {#each [1,2] as n}  {n}\n{/each}</pre>'
	],
	svgText: ['<svg><text><tspan>a</tspan> <tspan>b</tspan></text></svg>'],
	svgTextIf: [
		'<script>let {t} = $props();</script><svg><text>{#if t}<tspan>a</tspan> <tspan>b</tspan>{/if}</text></svg>',
		{
			t: 1
		}
	],
	svgTextNest: [
		'<svg><text><tspan><tspan>a</tspan> <tspan>b</tspan></tspan></text></svg>'
	],
	svgG: ['<svg><g> <a href="x">q</a> <a>z</a> </g></svg>'],
	svgFo: [
		'<svg><foreignObject><p>a <b>b</b> <i>c</i></p> <p>d</p></foreignObject></svg>'
	],
	svgSp: [
		'<script>let {r} = $props();</script><svg {...r}><path {...r}/></svg>',
		{
			r: {
				viewBox: '0 0 1 1',
				'stroke-width': 1,
				ONCLICK: 'alert(1)'
			}
		}
	],
	svgTitle: ['<svg><title>a b</title><desc>x</desc></svg>'],
	dynVoid: [
		'<script>let {t} = $props();</script><svelte:element this={t}/>',
		{
			t: 'br'
		}
	],
	dynImg: [
		'<script>let {t} = $props();</script><p><svelte:element this={t} src="x"/>z</p>',
		{
			t: 'img'
		}
	],
	dynNull: [
		'<script>let {t} = $props();</script><p><svelte:element this={t}>c</svelte:element></p>',
		{
			t: null
		}
	],
	dynUndef: [
		'<script>let {t} = $props();</script><p><svelte:element this={t}>c</svelte:element></p>'
	],
	dynText: [
		'<script>let {t} = $props();</script><svelte:element this={t} value="x"></svelte:element>',
		{
			t: 'textarea'
		}
	],
	dynSvg: [
		'<script>let {t} = $props();</script><svelte:element this={t} viewBox="0 0 1 1"><path d="M0"/></svelte:element>',
		{
			t: 'svg'
		}
	],
	classState: [
		'<script>class C { n=$state(1); d=$derived(this.n*2); #p=$state(3); get p(){return this.#p} constructor(){this.n=4} } const c=new C();</script><p>{c.n}{c.d}{c.p}</p>'
	],
	derivedDestr: [
		'<script>const {a,b=3} = $derived({a:1}); const [x,...y]=$derived.by(()=>[1,2,3])</script><p>{a}{b}{x}{y}</p>'
	],
	derivedComment: [
		'<script>const a = $derived(// hey\n 1 + 1 // two\n );const b = $derived((1,2)); let s=$state(/* c */)</script><p>{a}{b}{s}</p>'
	],
	derivedObj: [
		'<script>const a = $derived({x:1}); let o = $state({y:2});</script><p>{a.x}{o.y}</p>'
	],
	globalStyle: ['<p>x</p><style>:global(body){margin:0}</style>'],
	unusedStyle: ['<p>x</p><style>.no{margin:0}</style>'],
	emptyStyle: ['<p>x</p><style></style>'],
	globalBlock: ['<p>x</p><style>:global{ .a{margin:0} }</style>'],
	keyframes: [
		'<p class="a">x</p><style>@keyframes z{from{top:0}} .a{animation:z 1s}</style>'
	],
	snipDefault: [
		'{#snippet a(x=1,{y=2,...r}={},[z]=[3])}<i>{x}{y}{z}{Object.keys(r)}</i>{/snippet}{@render a()}{@render a(5,{y:6,q:1},[7])}'
	],
	snipRec: [
		'{#snippet t(n)}<i>{n}{#if n>0}{@render t(n-1)}{/if}</i>{/snippet}{@render t(3)}'
	],
	snipCond: [
		'<script>let {s} = $props();</script>{#snippet a()}A{/snippet}{#snippet b()}B{/snippet}{@render (s ? a : b)()}{@render (null)?.()}',
		{
			s: 0
		}
	],
	snipNested: [
		'{#each [1,2] as n}{#snippet a(m)}<i>{n}{m}</i>{/snippet}{@render a(n*2)}{/each}'
	],
	snipModule: [
		'<script module>export const z=1; export {q}</script>{#snippet q(x)}<b>{x}{z}</b>{/snippet}{@render q(1)}'
	],
	constDestr: ['{#if true}{@const {a,b:[c]}={a:1,b:[2]}}<i>{a}{c}</i>{/if}'],
	constKid: [
		'<script>import Kid from \'./Kid.svelte\'</script><Kid title="q">{@const a=1}<i>{a}</i></Kid>'
	],
	constText: ['<p>{#if true}{@const a=1} x {a} {/if}</p>'],
	eachDestr: [
		'{#each [{a:1,b:[2,3]},{a:4}] as {a,b:[c,d=9]=[7],...r},i (a)}<i>{a}{c}{d}{i}{Object.keys(r)}</i>{/each}'
	],
	eachMap: [
		"{#each new Map([[1,2]]) as [k,v]}{k}{v}{/each}{#each new Set([1]) as v}{v}{/each}{#each 'ab' as v}{v}{/each}"
	],
	eachNull: ['{#each null as v}{v}{:else}none{/each}'],
	eachShadow: [
		'<script>const items=[[1,2],[3]]</script>{#each items as items}{#each items as items, i}<i>{items}{i}</i>{/each}{/each}'
	],
	eachObj: ['{#each {a:1} as v}{v}{:else}none{/each}'],
	eachNum: [
		'<ul>{#each [1,2] as n}<li>{n}</li> {/each}</ul><p>{#each [1,2] as n}<b>{n}</b> {/each}</p><p>{#each [1,2] as n}{n} {/each}</p>'
	],
	eachMut: [
		"<script>const l=[1,2]; function add(){ if(l.length<4) l.push(9); return ''}</script>{#each l as n}{add()}{n}{/each}"
	],
	tableIf: [
		'<script>let {t} = $props();</script><table><tbody>{#if t}<tr><td>a</td> <td>b</td></tr> <tr></tr>{/if}</tbody></table>',
		{
			t: 1
		}
	],
	selWs: [
		'<script>let {t} = $props();</script><select value="a">{#if t}<option value="a">a</option> <option value="b">b</option>{/if} </select>',
		{
			t: 1
		}
	],
	ws1: ["<p>a <b>b</b>\n\n c {'d'} e\n<i>f</i></p>\n\n text\n"],
	ws2: [
		'<script>let {t} = $props();</script><p> {t} {t} </p><p>{t}\n{t}</p><p><b>a</b> {t} <b>b</b></p><p>{t} <!-- c --> {t}</p><p>a <!-- c --> b</p><p> <!-- c --> </p>',
		{
			t: 1
		}
	],
	ws3: [
		'<script>let {t} = $props();</script><p>{#if t} a {/if} {#if t} b {/if}</p><p>a{#if t} b{/if}</p><p>{#if t}<b>x</b> {/if}y</p>',
		{
			t: 1
		}
	],
	ws4: ['<p>\f a \u000b b</p><p>a </p>'],
	wsBtn: ['<button> a </button> <button> b </button>'],
	wsInlineSnip: ['<p>{#snippet a()}  z  {/snippet} x {@render a()} y</p>'],
	wsHtml: ["<p> {@html '<b>q</b>'} z</p>"],
	wsScript: ['a <script>let q=1</script> b'],
	wsTextTitle: [
		'<script>let {t} = $props();</script><svelte:head><title>\n a {t}\n b </title>\n<meta name="a">\n</svelte:head>',
		{
			t: '&<'
		}
	],
	titleNone: ['<svelte:head><title></title></svelte:head>'],
	titleTwo: [
		"<script>import K from './Titled.svelte'</script><svelte:head><title>Page</title></svelte:head><K/>"
	],
	titleIf: [
		'<script>let {t} = $props();</script><svelte:head>{#if t}<title>x {t}</title>{:else}<title>y</title>{/if}</svelte:head>',
		{
			t: 0
		}
	],
	titleTwo2: [
		"<script>import K from './Titled.svelte'</script><K/><svelte:head><title>Page</title></svelte:head>"
	],
	titleTwoLayout: [
		"<script>import K from './Titled.svelte'</script><svelte:head><title>Page</title></svelte:head><K/><K/>"
	],
	headScript: [
		'<svelte:head><script type="application/ld+json">{"a":1}</script><link rel="x" href="a&b">{@html "<meta name=z>"}</svelte:head>'
	],
	headStyle: ['<svelte:head><style>a{b:c}</style></svelte:head>'],
	scriptInBody: ['<div><script>var a = "<b>" && `${1}`;</script></div>'],
	nestedStyle: ['<div><style>p > a{b:"c"}</style></div>'],
	propsId: [
		'<script>const id=$props.id(); import Kid from \'./Kid.svelte\'</script><p {id}>x</p><Kid {id} aria-label="b"/>'
	],
	propsAll: [
		"<script>const p=$props(); const {a='d'}=p</script><p>{JSON.stringify(p)}{a}</p>",
		{
			b: 1
		}
	],
	propsNullDefault: [
		'<script>let {a=1,b=2} = $props();</script>{a}|{b}',
		{
			a: null
		}
	],
	propsRename: [
		"<script>let {a:b,'data-x':dx,...r} = $props();</script>{b}{dx}{JSON.stringify(r)}",
		{
			a: 1,
			'data-x': 2,
			c: 3
		}
	],
	ctx: [
		"<script>import {setContext,getContext,getAllContexts} from 'svelte'; import K from './Lender.svelte'; setContext('a',1);</script><K/><K v={2}><K/></K><K/>"
	],
	onDestroy: [
		"<script>import {onDestroy} from 'svelte'; let n=1; onDestroy(()=>{globalThis.__d=1});</script><p>{n}</p>"
	],
	mountAlias: [
		"<script>import {onMount as m} from 'svelte'; let n=1; m(()=>{n=2});</script><p>{n}</p>"
	],
	effInFn: [
		'<script>let n=$state(1); function f(){ $effect(()=>{n=3}) } f();</script><p>{n}</p>'
	],
	effectPre: [
		'<script>let n=$state(1); $effect.pre(()=>{n=3});</script><p>{n}</p>'
	],
	ts1: [
		'<script lang="ts" generics="T extends string">import type {X} from \'./x\'; type A={a:number}; let {a, b}: {a:T; b?:number} = $props(); const c = a as unknown as string; const d = <T,>(x:T)=>x;</script><p title={a as string} class="z {(b as number)!}">{(a as any).length satisfies number}{d<string>(c)}{b!}</p>{#each [1] as x (x as number)}{x as number}{/each}{#snippet s(q: number, w?: string)}{q}{w}{/snippet}{@render s(1 as number)}{#if a as any}k{/if}',
		{
			a: 'ab'
		}
	],
	comma: ['<p>{(1,2)}</p><p title={(1,2)}>x</p>'],
	objLit: ['<p>{({a:1}).a}{{b:2}.b}</p>'],
	exprComment: ['<p>{/* a */ 1 /* b */}{2 // c\n}</p>'],
	assignIf: [
		'<script>let a;</script>{#if a = 0}x{:else if (a = 3)}{a}{/if}{#if a, 0}z{/if}'
	],
	voids: ['<br/><hr><wbr><param name="a"><img alt="">'],
	selfClose: ['<div/><span class="a"/>x'],
	comments: ['<!-- a --><p>b</p><!-- c -->'],
	entities: [
		'<p title="a&quot;b&lt;&amp;amp;&#39;">&lt;b&gt; &amp;amp; &copy; &quot;</p>'
	],
	attrEnt: [
		'<script>let {t} = $props();</script><p title="{t} &quot; x">{t}</p>',
		{
			t: '"\'<>&'
		}
	],
	dupHead: ['<svelte:options runes={true}/><p>x</p>'],
	dash: ['<my-el some-prop="a" fooBar="b" {...{aB:1}}>x</my-el>'],
	bindFn: [
		"<script>let g=$state('b')</script><input bind:value={()=>g,(v)=>g=v}>"
	],
	bindOpen: [
		'<script>let g=$state(true)</script><details bind:open={g}></details><video bind:paused={g} bind:volume={g} bind:muted={g}></video><input type="checkbox" bind:checked={g} bind:indeterminate={g}>'
	],
	kidClass: [
		"<script>import K from './Kid.svelte'</script><K class={['a',{b:1}]} title=\"x {1}\" a b={false}>t</K>"
	],
	kidStyle: [
		'<script>import K from \'./Kid.svelte\'</script><K style="a:b" onclick={()=>{}} data-x={undefined}/>'
	],
	constShadow: [
		"<script>const name='outer'; function f(){ return [1].map(function g(){ const nam=2; return nam}) }; class name2{}; let x; try{ throw 'inner' }catch(name){ x=name }</script>{name}{x}"
	],
	shadowCatchFn: [
		"<script>const a='outer'; const f=({a:{a}})=>a;</script>{f({a:{a:1}})}{a}"
	],
	shadowSnippet: [
		"<script>const row='outer';</script>{#each [1] as n}{#snippet row()}z{/snippet}{@render row()}{/each}{row}"
	],
	shadowLet: [
		"<script>const t='A'; function q(){ let t; [t]=[2]; return t }</script>{t}{q()}"
	],
	shadowFnName: [
		"<script>const t='A'; const o=(()=>{ function t(){return 5} return t() })()</script>{t}{o}"
	],
	quietDrop: [
		'<script>let n=0; const unused = n++; const u2=(()=>{n=7})(); let {x=(n=9)}={}</script>{n}'
	],
	quietTag: [
		'<script>let n=0; const tg=()=>{n=4}; const unused = tg`x`;</script>{n}'
	],
	labels: [
		'<script>let n=1; foo: for(const a of [1,2]){ n+=a; break foo }  if(n){ var z=3 } </script>{n}{z}'
	],
	varDraw: [
		'<script module>const draw=1; const html=2, text=3</script>{draw}{html}{text}'
	],
	importDraw: [
		'<script>import draw from \'./Kid.svelte\'; const Draw=draw</script><Draw title="1"/>'
	],
	frag: ['<div>{#each [] as a}{a}{/each}</div>{#if false}x{/if}'],
	rawText: ['<p>{"<b>"}{`a`}{"$"}{"{x}"}`</p>'],
	dataSpread: [
		'<script>let {r} = $props();</script><p {...r} title="own" {...{lang:"es"}} id="z">x</p>',
		{
			r: {
				title: 'r',
				id: 'q',
				$$x: 1,
				'on:click': 'z',
				onfoo: 's',
				on: 'k',
				'a b': 1,
				'': 2,
				é: 3
			}
		}
	],
	spreadNull: ['<p {...null} {...undefined} {...false} a="1">x</p>'],
	spreadClass: [
		'<script>let {r} = $props();</script><p class="a" {...r}>x</p><p {...r} class="b">y</p><p {...r} style:color="red">z</p><p {...r} style="top:0" style:color="red">z</p>',
		{
			r: {
				class: [
					'q',
					{
						w: 1
					}
				],
				style: 'left:0'
			}
		}
	],
	spreadStyleBefore: [
		'<script>let {r} = $props();</script><p style="top:0" {...r} style:color="red">z</p><p class="a" class:b={true}>{r}</p>',
		{
			r: {}
		}
	],
	mathml: ['<math><mi>x</mi> <mo>+</mo></math>'],
	imgLoad: ['<img src="a" onload={()=>1} loading="lazy" srcset="a 1x">'],
	aria: [
		'<script>let {v} = $props();</script><p aria-hidden={v} role={v} spellcheck={v} popover={v} tabindex={v}>x</p>',
		{
			v: true
		}
	],
	reqOnly: ['<form><input required=""></form>'],
	vid: ['<video controls="" muted="" playsinline=""></video>'],
	andTitle: [
		'<script>let {a} = $props();</script><p title={a && "x"}>x</p>',
		{
			a: true
		}
	],
	propText: [
		"<script>import K from './Kid.svelte'; let {on,x}=$props()</script><K title=\"n {on ? x : ''}\"/>",
		{
			on: 1
		}
	],
	taSpread2: [
		'<script>let {r} = $props();</script><textarea {...r}></textarea>',
		{
			r: {
				value: 'hello',
				rows: 2
			}
		}
	],
	constArr2: [
		"<script>let {more=['b','c'], ...r}=$props(); const cls=$derived(['a',...more, r.x])</script><p class={cls}>x</p>"
	],
	each5: [
		'<script>let {a=[1]}=$props()</script>{#if a.length ? a[0] : false}y{/if}'
	],
	nbspPara: ['<p>a</p>&nbsp;'],
	nbspSep: [
		'<script>let {a} = $props();</script><span>{a}</span>&nbsp;&nbsp;<span>b</span>',
		{
			a: 1
		}
	],
	nbspOnlyIf: [
		'<script>let {a} = $props();</script>{#if a}&nbsp;{/if}',
		{
			a: 1
		}
	],
	nbspElse: [
		'<script>let {a} = $props();</script><td>{#if a}{a}{:else}&nbsp;{/if}</td>'
	],
	nullish: [
		'<script>let {a} = $props();</script><p title="{a}">x</p><p title="{a}-{a}">x</p>'
	],
	inputNum: [
		'<script>let {a} = $props();</script><input type="number" value={a} min={a} step="any">',
		{
			a: 0
		}
	]
};
