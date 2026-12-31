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
	],
	derGuard1: [
		'<script>let {user} = $props(); const name = $derived(user.name);</script>{#if user}<b>{name}</b>{:else}anon{/if}'
	],
	derGuard2: [
		'<script>let {items} = $props(); const first = $derived(items[0].title.toUpperCase());</script>{#if items.length}{first}{:else}none{/if}',
		{ items: [] }
	],
	derHoist: [
		'<script>const total = $derived(sum()); const rows=[1,2]; function sum(){return rows.length}</script>{total}'
	],
	derPush: [
		'<script>const l=[1]; const n=$derived(l.length); l.push(2);</script>{n}'
	],
	derMember: [
		'<script>const o={a:1}; const d=$derived(o.a); o.a=5;</script>{d}'
	],
	derFn: [
		'<script>let n=1; const d=$derived(n*2); function set(){n=4} set();</script>{d}'
	],
	derIf: [
		'<script>let {q}=$props(); let n=1; const d=$derived(n*2); if(q){n=4}</script>{d}',
		{ q: 1 }
	],
	derNested: [
		'<script>let {a=1}=$props(); const b=$derived(a+1); const c=$derived(b*2); const d=$derived.by(()=>{let s=0; for(const x of [b,c]) s+=x; return s})</script>{b}{c}{d}'
	],
	derFnValue: [
		'<script>const fmt=$derived((x)=>x+unit); const unit="s";</script>{fmt(1)}'
	],
	derWrite: [
		'<script>let {a}=$props(); let d=$derived(a*2); d=9;</script>{d}',
		{ a: 1 }
	],
	derDestrDefault: [
		'<script>let {o}=$props(); const {a=2,...r}=$derived(o);</script>{a}{JSON.stringify(r)}',
		{ o: { b: 3 } }
	],
	derMap: [
		'<script>let {o}=$props(); const m=$derived(new Map(o.map(x=>[x,x*2])));</script>{#each m as [k,v]}{k}:{v} {/each}',
		{ o: [1, 2] }
	],
	derShadowParam: [
		'<script>const f=$derived([1,2].map((rows)=>rows*2)); const rows=3;</script>{f}{rows}'
	],
	listCapture: [
		'<script>let {size="lg"}=$props(); const cls=$derived(["btn",size]);</script><p class={cls}>x</p>{#each ["sm","md"] as size}<i class={cls}>{size}</i>{/each}'
	],
	listCaptureSnip: [
		'<script>let {on=true}=$props(); const cls=$derived(["btn", on && "on"]);</script>{#snippet s(on)}<i class={cls}>{on}</i>{/snippet}{@render s(false)}'
	],
	listCaptureConst: [
		'<script>let {kind="a"}=$props(); const cls=$derived(["btn", `k-${kind}`]);</script>{#if true}{@const kind="z"}<i class={cls}>{kind}</i>{/if}'
	],
	listIndex: [
		'<script>let {i="outer"}=$props(); const cls=$derived(["btn", i]);</script>{#each [1] as x, i}<i class={cls}>{x}</i>{/each}'
	],
	listAndNum: [
		'<script>let {n}=$props();</script><p class={["a", n && "b", n && `c-${n}`, n || "z", n ? "y":"w"]}>x</p>',
		{ n: 0 }
	],
	listTern: [
		'<script>let {n}=$props();</script><p class={["a", n ? "b" : undefined, {q:n, "r s":!n}, null]}>x</p>',
		{ n: 0 }
	],
	listObjFirst: ['<p class={[{a:1},"b"]}>x</p>'],
	listEmptyFirst: ['<p class={["", "b"]}>x</p>'],
	listArrow: [
		'<script>let {f}=$props();</script><p class={["a", f?.x && f.x.y]}>x</p>'
	],
	listQuote: [
		'<script>let {q} = $props();</script><p class={["a", q]}>x</p>',
		{ q: '"><b>' }
	],
	svgSpreadOwn: [
		'<script>let {r} = $props();</script><svg {...r} viewBox="0 0 24 24"><path d="M0"/></svg>',
		{ r: { viewBox: '0 0 1 1', width: 3 } }
	],
	svgSpreadOwn2: [
		'<script>let {...r} = $props();</script><svg viewBox="0 0 24 24" {...r}><path d="M0"/></svg>',
		{ viewBox: '0 0 1 1' }
	],
	svgPAR: [
		'<script>let {r} = $props();</script><svg {...r} preserveAspectRatio="none"></svg>',
		{ r: { preserveAspectRatio: 'xMidYMid' } }
	],
	svgBool: [
		'<script>let {h} = $props();</script><svg hidden={h} focusable={h}><g hidden={h}/></svg>',
		{ h: false }
	],
	svgClass: [
		'<script>let {c} = $props();</script><svg class={c} class:x={true}><g class="{c} q"/></svg>',
		{ c: 'a' }
	],
	svgStyleDir: ['<svg style:width="2px" fill="none"><g style:--x="1"/></svg>'],
	svgIf: [
		'<script>let {a} = $props();</script><svg>{#if a}<g><circle r="1"/> <circle r="2"/></g>{/if} {#each [1,2] as n}<rect width={n}/> {/each}</svg>',
		{ a: 1 }
	],
	svgA: [
		'<svg><a href="/x"><text>a <tspan>b</tspan></text></a> <use xlink:href="#a"/></svg>'
	],
	svgFilter: [
		'<svg><filter id="f"><feGaussianBlur stdDeviation="2"/> <feMerge><feMergeNode/></feMerge></filter></svg>'
	],
	spDefEmpty: [
		'<script>let {r} = $props();</script><input {...r}>',
		{ r: { defaultValue: 'x', value: '' } }
	],
	spDefNull: [
		'<script>let {r} = $props();</script><input {...r}><input type="checkbox" {...{defaultChecked:true, checked:false}}>',
		{ r: { defaultValue: 'x', value: null } }
	],
	spOwnUndef: [
		'<script>let {r} = $props();</script><p {...r} title={undefined} class={undefined}>x</p>',
		{ r: { title: 'a', class: 'b', id: 'c' } }
	],
	spStyleObj: [
		'<script>let {r} = $props();</script><p {...r} style:color="red" class="x">x</p>',
		{ r: { style: 'color:blue;top:0' } }
	],
	spStyleOwn: [
		'<script>let {r} = $props();</script><p {...r} style="left:0">x</p>',
		{ r: { style: 'top:0' } }
	],
	spSelect: [
		'<script>let {r,v} = $props();</script><select {...r} value={v}><option value="a">a</option><option value="b">b</option></select>',
		{ r: { name: 'q', value: 'a' }, v: 'b' }
	],
	spArr: [
		'<script>let {r} = $props();</script><p {...r}>x</p>',
		{
			r: {
				hidden: false,
				translate: true,
				'aria-busy': false,
				draggable: true,
				data: 0,
				class: ''
			}
		}
	],
	spHtmlProps: [
		'<script>let {r} = $props();</script><div {...r}>x</div>',
		{ r: { innerHTML: '<b>', textContent: 'q', children: 'z', style: null } }
	],
	seGroup: [
		'<script>let {v} = $props();</script><select value={v}>{#each ["a","b"] as o}<option value={o}>{o}</option>{/each}</select>',
		{ v: 'b' }
	],
	seObj: [
		'<script>const os=[{id:1},{id:2}]; let v=os[1];</script><select value={v}>{#each os as o}<option value={o}>{o.id}</option>{/each}</select>'
	],
	seEmpty: [
		'<script>let {v} = $props();</script><select value={v}><option value="">-</option><option value="b">b</option></select>',
		{ v: '' }
	],
	seStr: [
		'<script>let {v} = $props();</script><select value={v}><option value={2}>-</option></select><select><option value="2">b</option></select>',
		{ v: '2' }
	],
	seBind: [
		'<script>let v=$state("b")</script><select bind:value={v}><option value="a">a</option><option value="b">b</option></select>'
	],
	seTplOpt: [
		'<script>let {v} = $props();</script><select value={v}><option value="{v}">a</option><option value="x-{v}">b</option></select>',
		{ v: '2' }
	],
	seSnippet: [
		'<script>let {v} = $props();</script>{#snippet o(x)}<option value={x}>{x}</option>{/snippet}<select value={v}>{@render o("a")}{@render o("b")}</select>',
		{ v: 'b' }
	],
	wsA: ['<p>\n\t{1}\n\t{2}\n</p>\n<p>a\n\n{1}</p>'],
	wsB: [
		'<script>let {a} = $props();</script><p>Hola, {a}! <a href="/">ver</a>.</p><p>{a}<br>{a} <br> {a}</p>',
		{ a: 'x' }
	],
	wsC: [
		'<script>let {a} = $props();</script><p>{#if a}<b>1</b>{/if} <i>2</i> {#if a}<b>3</b>{/if}</p>',
		{ a: 1 }
	],
	wsE: [
		'<p>{"a"} {" b "} c</p><p>{" "}</p><p>{" "}x</p><p>x{" "}</p><p><b>a</b>{" "}<b>c</b></p>'
	],
	wsF: [
		'<script>let {a} = $props();</script><span>{a}</span>\n{a}\n<span>{a}</span>',
		{ a: 1 }
	],
	wsG: [
		'<script>import K from \'./Kid.svelte\'</script><p>a <K title="x"/> b <K title="y"> in </K>c</p>'
	],
	wsH: [
		'<table>\n<thead>\n<tr>\n<th>a</th>\n</tr>\n</thead>\n<tbody>\n{#each [1,2] as n}\n<tr>\n<td>{n}</td>\n</tr>\n{/each}\n</tbody>\n</table>'
	],
	wsI: ['<pre><code>a\n  {"b"}\n</code></pre><pre>{#if true}\n x\n{/if}</pre>'],
	wsJ: ['<p>a&#32;&#32;b&ensp;c&#10;d</p><p>&#160;{1}&#160;</p>'],
	wsL: [
		'<p>{@html "a"} {@html "b"}</p><div>{@html null}{@html undefined}{@html 0}{@html false}</div>'
	],
	wsM: [
		'<dl>{#each [1] as n}<dt>{n}</dt><!-- c --><dd>x</dd>{/each}</dl> tail <!-- z -->'
	],
	wsN: [
		'<button>\n  <b>x</b>\n  Guardar\n</button><label>Nombre\n<input></label>'
	],
	wsTextareaPre: ['<textarea>  a {"b"}  </textarea><listing> x </listing>'],
	cxUndef: [
		"<script>import {setContext,hasContext} from 'svelte'; setContext('a',undefined);</script>{hasContext('a')}{hasContext('b')}"
	],
	cxCreate: [
		"<script module>import {createContext} from 'svelte'; const [g,s]=createContext();</script><script>s(4)</script>{g()}"
	],
	clsx: [
		"<script>let {c}=$props(); const cls = $derived([c, 'b'])</script><p class={cls}>{cls}</p>",
		{ c: 'a' }
	],
	dis: ['<script>const disabled="";</script><button {disabled}>x</button>'],
	disLit: ['<button disabled={""}>x</button>'],
	disTern: [
		'<script>const a=false</script><button disabled={a ? "x" : ""}>x</button>'
	],
	boolSpreadAfter: [
		'<script>let {r} = $props();</script><button {...r} disabled>x</button>',
		{ r: { disabled: false } }
	],
	xlink: [
		'<script>let {r} = $props();</script><svg><use {...r} xlink:href="#own"/></svg>',
		{ r: { 'xlink:href': '#r' } }
	],
	svgIcon: [
		'<script>let {size=24, ...rest}=$props()</script><svg xmlns="http://www.w3.org/2000/svg" {...rest} width={size} height={size} viewBox="0 0 24 24" strokeWidth="2"></svg>',
		{ viewBox: '0 0 48 48', width: 9 }
	],
	dynSvgSpread: [
		'<script>let {r} = $props();</script><svg><svelte:element this={"rect"} {...r} rX="3"/></svg>',
		{ r: { rX: 1 } }
	],
	kidSnippetUsesSibling: [
		'<script>import K from \'./Kid.svelte\'</script><K title="t">{#snippet cell(x)}<i>{x}</i>{/snippet}{#snippet header()}{@render cell(1)}{/snippet}{@render cell(2)}</K>'
	],
	kidNestedKid: [
		'<script>import K from \'./Kid.svelte\'</script><K title="a"><K title="b"><K title="c">x</K></K> y <K title="d"/></K>'
	],
	eachConstOrder: [
		'{#each [1] as n}{#snippet s()}{q}{/snippet}{@const q=n+1}{@render s()}{/each}'
	],
	mountIf: [
		"<script>import {onMount} from 'svelte'; let n=1; if (n>2) onMount(()=>{}); n=5</script>{n}"
	],
	derGuardProps: [
		'<script>let {order}=$props(); const total=$derived(order.items.reduce((a,b)=>a+b,0));</script>{#if order}<b>{total}</b>{:else}<p>No existe</p>{/if}'
	],
	derUnread: [
		'<script>let {o}=$props(); const t=$derived(o.a.b); const show=$derived(!!o);</script>{#if show}{t}{/if}'
	],
	derCallback: [
		'<script>let {l=[1,2]}=$props(); const seen=new Set(); l.forEach(x=>seen.add(x)); const n=$derived(seen.size); seen.add(9)</script>{n}'
	],
	derFalseRefuse: [
		'<script>let {a=[1]}=$props(); const n=$derived(a.map(item=>item*2)); for(const item of a){} let item=3;</script>{n}{item}'
	],
	derCatchName: [
		'<script>let {a=1}=$props(); const n=$derived.by(()=>{ try { return a.x.y } catch (err) { return "e" } }); let err=2;</script>{n}{err}'
	],
	derFnHoistOk: [
		'<script>const label=$derived(f(2)); function f(x){return x*K} const K=3;</script>{label}'
	],
	onProp: [
		'<script>import K from \'./Kid.svelte\'</script><K onboarded={true} ondemand="x" title="a"/>'
	],
	type$: [
		'<script lang="ts">let {x}: {x?: {$ref: string}} = $props();</script>{x ? 1 : 2}'
	],
	mathInv: [
		'<script>let {a=2} = $props();</script><p>{a ** 2}{a, 3}{!a}{-a}</p>'
	],
	yieldArrowObj: ['<p>{JSON.stringify([1].map(x=>({x})))}</p>'],
	boolAttrQuoted: [
		'<script>let {b} = $props();</script><button disabled="{b}" hidden="{b}">x</button>',
		{ b: false }
	],
	mixed: [
		'<script>let {b} = $props();</script><input checked="a{b}" value="{b}{b}">',
		{ b: false }
	],
	clsDirSpreadOwn: [
		'<script>let {r,o} = $props();</script><p {...r} class="a" class:o>x</p>',
		{ r: { class: 'z' }, o: 1 }
	],
	inputColor: [
		'<script>let {r} = $props();</script><input type="checkbox" value="1" {...r} checked={false}>',
		{ r: { checked: true } }
	],
	preNl: [
		'<script>let t="\\nx"</script><pre>{@html t}</pre><pre class="a">\n\n{t}</pre>'
	],
	headIf: [
		'<script>let {a} = $props();</script><svelte:head>{#if a}<meta name="x" content={a}>{/if}{#each [1,2] as n}<link rel="preload" href="/{n}">{/each}</svelte:head>',
		{ a: 1 }
	],
	labelStmt: [
		'<script lang="ts">let a: number = 1; type T = typeof a; let b = <T>a; enumLike: { a = 2 }</script>{a}{b}'
	],
	attrNum: [
		'<td colspan={2} rowspan="3">x</td><progress value={0} max={1}></progress><meter value={0.5}></meter>'
	],
	constTag: [
		'<script>let {a=[1,2]} = $props();</script>{#each a as n}{@const twice = n * 2}<b>{twice}</b>{/each}'
	],
	declared: [
		'<script>let {a=[{n:1},{}]} = $props();</script>{#each a as it}{const {n = 3} = it, twice = $derived(n * 2)}{const deep = $derived.by(() => twice + 1)}<b class={n}>{twice}{deep}{#if n > 1}{const twice = $derived(it.x.y)}no{/if}</b>{/each}'
	],
	scopedSwitch: [
		'<script>let {on=true} = $props();</script><p class="box" class:on>x</p><i class:on={!on}>y</i><style>.on{color:red}</style>'
	],
	classAway: [
		'<script>let {own} = $props();</script><p class={["a", "b", own, {a: false}, "c"]}>x</p><p class={["a", own]}>y</p><p class={[{a: true}, ["b", {a: false}], {"b c": 1}]}>z</p>',
		{ own: { b: false, d: 1, a: null } }
	],
	weighed: [
		'<script>let {v,r} = $props();</script><input class="a" value={v} defaultValue="x" style:color="red"><input {...r} defaultValue="y" class={["a", v]}><input type="checkbox" checked={v} defaultChecked><input value="" defaultValue="x"><textarea defaultValue="x"></textarea><p defaultValue="x">z</p>',
		{ r: { value: null, id: 'i' } }
	],
	selFirst: [
		'<script>let {v,r} = $props();</script><select defaultValue="b"><option value="a">a</option><option value="b">b</option></select><select value={v} defaultValue="b"><option value="a">a</option><option value="b">b</option></select><select {...r} value={["a", "b"]}><option value="a">a</option><option value="b">b</option></select><select value={["a"]}><option value="a">a</option></select>',
		{ r: { multiple: true } }
	],
	deepRunes: [
		'<script>let {a} = $props(); const b = $derived.deep(a.x), c = $derived.deep.by(() => b + 1);</script>{#if a}{b}{c}{/if}',
		{ a: { x: 1 } }
	],
	shVarHoist: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const total = $derived(String(a) + b);function f() { if (a) { var total = 'v' } return total };</script>{f()}|{total}"
	],
	shVarFor: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const total = $derived(String(a) + b);function f() { for (var total = 0; total < 2; total++); return total };</script>{f()}|{total}"
	],
	useNew: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const K = $derived(o.k ?? class { v = a });</script>{new K().v}{new K.constructor('return 5')()}"
	],
	useNewMember: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const lib = $derived({ Box: class { v = 'boxed' } });</script>{new lib.Box().v}"
	],
	useNewDeep: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const lib = $derived({ x: { Box: class { v = 'b' } } });const f = () => new lib.x['Box']().v</script>{f()}"
	],
	unreadThrowIn: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const has = $derived('k' in n);</script>{#if n}{has}{/if}ok"
	],
	unreadThrowInst: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const has = $derived(o instanceof n);</script>{#if n}{has}{/if}ok"
	],
	unreadThrowBig: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const has = $derived(n + 1n);</script>{#if n}{has}{/if}ok"
	],
	unreadThrowNeg: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const has = $derived(+(n ?? 1n));</script>{#if n}{has}{/if}ok"
	],
	unreadPattern: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const { x, y } = $derived(n); const [z] = $derived(n);</script>{#if n}{x}{y}{z}{/if}ok"
	],
	unreadPatternDeep: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const { x: { deep } } = $derived(n ?? {});</script>{#if n}{deep}{/if}ok"
	],
	patArrClass: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const [cls, other] = $derived(['one', b]);</script><p class={cls}>x</p><p class={other}>y</p>"
	],
	patArrClass2: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const [cls = 'd'] = $derived(['one two', b, 'three']);</script><p class={cls}>x</p>"
	],
	patLenClass: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const { length } = $derived(['one', b]);</script><p class={length}>x</p>"
	],
	reassignUnread: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();let d = $derived(n.x); const bump = () => { d = 9 };</script>{#if n}{d}{bump()}{/if}ok"
	],
	reassignLazy: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();let d = $derived(e + 1); const e = $derived(a * 2); function bump() { d++ } bump()</script>{d}{e}"
	],
	reassignFwd: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();let d = $derived(later + 1); const later = 4; function bump() { d = 2 }</script>{d}{typeof bump}"
	],
	patSelfLazy: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const get = () => o; const { x, z = x } = $derived(get());</script>{x}{z}"
	],
	patSelfLazy2: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const { u, v = u, w = v } = $derived(o.k ?? { u: 5 });</script>{w}"
	],
	patSelfLazyArr: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const [p, q = p] = $derived(b.split(''));</script>{p}{q}"
	],
	patKeyLazy: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const { u, [u]: v } = $derived(o.k ?? { u: 'q', q: 3 });</script>{v}"
	],
	unreadUser: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const { x, y } = $derived(n);</script>{#if n}<p>{x}{y}</p>{:else}none{/if}"
	],
	unreadRest: [
		"<script lang=\"ts\">let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const { x, ...r } = $derived(n as any);</script>{#if n}<p {...r}>{x}</p>{:else}none{/if}"
	],
	unreadUserClass: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();const [first] = $derived(n);</script>{#if n}{first}{/if}k"
	],
	classFieldIdentity: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();class K { l = $derived([1]); n = $state(0); c = $derived.by(() => ++cnt) } let cnt = 0; const k = new K();</script>{k.l === k.l}{k.c}{k.c}"
	],
	classFieldAssign: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();class K { v = $derived(1); set(x) { this.v = x; return this } } const k = new K().set(7);</script>{k.v}"
	],
	dRootHead: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();</script><svelte:head><title>{t}</title><meta name=\"k\" content={t} /></svelte:head>{const t = b + '!'}"
	],
	dElement: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();</script><div>{const y = b + 1}<p>{y}</p></div>{const y = 2}{y}"
	],
	dDestrDerivedNull: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();</script>{const { x } = $derived(n)}{#if n}{x}{/if}ok"
	],
	sNamedSet2: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n } = $props();</script>{#snippet Set(x)}<p {...x} class=\"a\">x</p>{/snippet}{@render Set({ class: 'z', id: 'i' })}"
	],
	sc9: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false, z = 0, e = '', H } = $props();</script><svelte:element this=\"p\" class=\"a\" {...o}>x</svelte:element><style>.a { color: red } .on { color: blue } p.k { top: 0 }</style>",
		{
			H: '"\'&<>`${x}</textarea></select></style></script><img src=x onerror=1>'
		}
	],
	st1: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false, z = 0, e = '', H } = $props();</script><p style=\"color: red; COLOR: blue\" style:color={b}>x</p>",
		{
			H: '"\'&<>`${x}</textarea></select></style></script><img src=x onerror=1>'
		}
	],
	st2: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false, z = 0, e = '', H } = $props();</script><p style=\"Color: red; top: 0\" style:color=\"blue\">x</p>",
		{
			H: '"\'&<>`${x}</textarea></select></style></script><img src=x onerror=1>'
		}
	],
	st3: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false, z = 0, e = '', H } = $props();</script><p style=\"a:b;c\" style:color={f} style:top={z} style:left={e} style:right={n}>x</p>",
		{
			H: '"\'&<>`${x}</textarea></select></style></script><img src=x onerror=1>'
		}
	],
	st6: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false, z = 0, e = '', H } = $props();</script><p style=\"color: red\" style:COLOR=\"blue\">x</p>",
		{
			H: '"\'&<>`${x}</textarea></select></style></script><img src=x onerror=1>'
		}
	],
	st7: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false, z = 0, e = '', H } = $props();</script><p style={H} style:top=\"0\">x</p>",
		{
			H: '"\'&<>`${x}</textarea></select></style></script><img src=x onerror=1>'
		}
	],
	se31: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false, z = 0, e = '', H } = $props();</script><select MULTIPLE value={list}><option value=\"p\">p</option><option value=\"q\">q</option></select>",
		{
			H: '"\'&<>`${x}</textarea></select></style></script><img src=x onerror=1>'
		}
	],
	pr9: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false, z = 0, e = '', H } = $props();</script><pre>{const q = '\\nq'}{q}</pre>",
		{
			H: '"\'&<>`${x}</textarea></select></style></script><img src=x onerror=1>'
		}
	],
	pr10: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false, z = 0, e = '', H } = $props();</script><pre>{const q = 1}\n{b}</pre>",
		{
			H: '"\'&<>`${x}</textarea></select></style></script><img src=x onerror=1>'
		}
	],
	pr11: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false, z = 0, e = '', H } = $props();</script><pre><!-- c -->\n x</pre>",
		{
			H: '"\'&<>`${x}</textarea></select></style></script><img src=x onerror=1>'
		}
	],
	v2: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false, z = 0, e = '', H } = $props();</script>{#snippet r()}<circle CX={1} hidden={f} disabled={f} /><g><path/></g>{/snippet}<svg>{@render r()}</svg>",
		{
			H: '"\'&<>`${x}</textarea></select></style></script><img src=x onerror=1>'
		}
	],
	sib: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script><p>{const l = a + 1}{l}</p><p>{const l = b + 1}{l}</p>"
	],
	sibInIf: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script>{#if a}<p>{const l = a + 1}{l}</p><p>{const l = b + 1}{l}</p>{/if}"
	],
	leakIf: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script>{#if a}<p>{const b = 'in'}{b}</p>{b}{/if}"
	],
	leakIfBefore: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script>{#if a}{b}<p>{const b = 'in'}{b}</p>{/if}"
	],
	leakRootProp: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script><p>{const b = 'in'}{b}</p>{b}"
	],
	leakScript: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();const q = $derived(b + 'out');</script><p>{const q = 'in'}{q}</p>{q}"
	],
	leakScriptLit: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();const q = 'out';</script><p>{const q = 'in' + a}{q}</p>{q}"
	],
	leakEach: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script>{#each list as l}<p>{const l = 'in'}{l}</p>{l}{/each}"
	],
	leakLet: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script>{#if a}<p>{let b = 'in'}{b}</p><i>{b}</i>{/if}"
	],
	dynSame: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script><svelte:element this=\"p\">{const l = 1}{l}</svelte:element><svelte:element this=\"p\">{const l = 2}{l}</svelte:element>"
	],
	selP: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script><svelte:element this=\"p\" class=\"a\">x</svelte:element>"
	],
	selP2: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script><svelte:element this=\"p\" class=\"a\">x</svelte:element><style>.a { color: red }</style>"
	],
	selP5: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script><svelte:element this=\"p\" {...o}>x</svelte:element>"
	],
	selP6: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script><svelte:element this=\"svg\" class=\"a\"><path/></svelte:element>"
	],
	selP7: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script><svelte:element this=\"custom-el\" class=\"a\">y</svelte:element>"
	],
	headConst: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script><svelte:head><title>{ti}</title></svelte:head>{const ti = b + '|shop'}<h1>{ti}</h1>"
	],
	svgBool3: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script><svg><g inert={f} hidden={f} autofocus={t} /><text selected={f}>x</text></svg>"
	],
	svgA3: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();</script><svg><a href=\"x\" disabled={f}><rect /></a></svg>"
	],
	userOpt2: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();const { name, nick = name } = $derived(n ?? null);</script>{#if n}<b>{name}{nick}</b>{:else}<a href=\"/in\">In</a>{/if}"
	],
	defSelfCall: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();const { x, label = `n${x}` } = $derived(Object.assign({}, o));</script>{x}{label}"
	],
	defSelfUnread: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();const { x, label = x } = $derived(Object.assign({}, o));</script>{x}"
	],
	newTpl: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();const Lib = $derived(Object.freeze({ A: class { v; constructor(v) { this.v = v } } }));</script>{new Lib.A(1).v}"
	],
	newIntl: [
		"<script>let { a = 1, b = 'x', o = { x: 1, y: 'why' }, list = ['p','q'], n, t = true, f = false } = $props();const Lib = $derived(o.lib ?? Intl); const fmt = $derived(new Lib.NumberFormat('en')); </script>{fmt.format(5)}"
	],
	tagVar: [
		'<script>const p = \'h2\';</script><svelte:element this="p">x</svelte:element>{p}'
	],
	cardUser: [
		'<script>let { user } = $props(); const { name } = $derived(user);</script>{#if user}{name}{:else}guest{/if}'
	],
	twoCards: [
		'<script>let { a = 2, b = 3 } = $props();</script><div>{const total = $derived(a * 2)}{total}</div><div>{const total = $derived(b * 2)}{total}</div>'
	],
	money: [
		"<script>let { price = 5 } = $props();</script>{#if price}<s>{const price = 'old'}{price}</s><b>{price}</b>{/if}"
	],
	preComment: ['<pre><!-- c -->\nx</pre>'],
	module: [
		"<script>import count, { closing, Counter } from './counter.svelte'; const a = new Counter(); a.own = 9; const b = new Counter();</script>{closing}{a.next === a.next}{a.own}{b.own}{count(3).size()}"
	],
	l5: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\n</script>{#each items as item}{const { name, price: cost = 0 } = $derived(item)}<p>{name}:{cost}</p>{/each}"
	],
	g1: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst name = $derived(user.name); const { mail, role: { title } } = $derived(user);</script>{#if user}<p>{name}{mail}{title}</p>{:else}<a href=\"/in\">in</a>{/if}"
	],
	g2: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst name = $derived(user.name); const { mail, role: { title } } = $derived(user);</script>{#if user}<p>{name}{mail}{title}</p>{:else}<a href=\"/in\">in</a>{/if}",
		{ user: { name: 'N', mail: 'm', role: { title: 'T' } } }
	],
	g8: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst { a: q1, b: [q2 = a, ...q3] = [], ...q4 } = $derived(user ?? {});</script>{q1 ?? 'none'}{q2}{q3.length}{JSON.stringify(q4)}"
	],
	s10: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nlet { x: p1, y: p2 } = $derived(o); const g = () => { p1 = 9; p2.z = 'mut'; }; g();</script>{p1}{p2.z}{o.x}{o.y.z}"
	],
	s11: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nlet { x: p1, y: p2 } = $derived(o); p1++; [p1] = [p1 + 1]; ({ x: p2 } = { x: p1 });</script>{p1}{p2}"
	],
	s14: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nlet v = $derived(a); const old = v++; const pre = ++v; const neg = -v; delete o.x;</script>{old}{pre}{neg}{v}{'x' in o}"
	],
	m1: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst meta = $derived({ title: b + '!' }); const has = typeof import.meta.url;</script><svelte:head><title>{meta.title}</title><meta name=\"d\" content={meta.title}></svelte:head>{has}{typeof import.meta}{meta.title}"
	],
	m4: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst env = $derived(b); const z = import.meta.env ?? 'none';</script>{env}{typeof z}"
	],
	k5: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst api = $derived({ get: () => ({ u: 'U' }), n: null }); const { get, n: nn = 'N' } = $derived(api);</script>{api.get().u}{api?.n?.x}{get().u}{nn}{api['get']().u}"
	],
	v5: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nvar x = $derived(a + 1); var { x: y } = $derived(o); function g() { return x + y } var z = $state(3);</script>{x}{y}{g()}{z}"
	],
	f2: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst errors = $derived({ name: b }); const { name: err, mail: err2 = 'none' } = $derived(errors);</script><input name=\"n\" aria-describedby={err ? 'e' : null} disabled={!err} readonly={f} required={t} maxlength={5} value={null}>{#if err}<p id=\"e\">{err}{err2}</p>{/if}"
	],
	z11: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst get = () => ({ v: a }); const { v } = $derived(get()); const { v: v2 } = $derived.by(get); const [p0, , p2 = v] = $derived(['p']);</script>{v}{v2}{p0}{p2}"
	],
	d2: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }, { id: 3, name: 'Cam', price: 7, qty: 0, tags: ['c'] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nlet { name } = $derived(user); const set = () => { name = 'set' }; set();</script>{name}"
	],
	d3: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }, { id: 3, name: 'Cam', price: 7, qty: 0, tags: ['c'] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst [first, ...others] = $derived(items); const { name: nm, tags: [tag1 = 'none'] } = $derived(first); const { length } = $derived(others);</script>{nm}{tag1}{length}"
	],
	d4: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }, { id: 3, name: 'Cam', price: 7, qty: 0, tags: ['c'] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst { x: p, ...rest } = $derived({ ...o, w: a }); const { y: { z: deep }, w = 5 } = $derived(rest);</script>{p}{deep}{w}{Object.keys(rest).join()}"
	],
	d5: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }, { id: 3, name: 'Cam', price: 7, qty: 0, tags: ['c'] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst k = 'x'; const { [k]: dyn, [`y`]: { z = dyn } = {} } = $derived(o);</script>{dyn}{z}"
	],
	d6: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }, { id: 3, name: 'Cam', price: 7, qty: 0, tags: ['c'] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst { a: a1 = 1, b: b1 = a1 + 1, c: c1 = b1 + a1 } = $derived({});</script>{a1}{b1}{c1}"
	],
	d7: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }, { id: 3, name: 'Cam', price: 7, qty: 0, tags: ['c'] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nfunction pick() { const { x: p } = $derived(o); let { y: yy } = $derived(o); yy = 4; return [p, yy].join() } class Z { go() { const { x: p } = $derived(o); return p + this.k } k = 1 }</script>{pick()}{new Z().go()}"
	],
	im2: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }, { id: 3, name: 'Cam', price: 7, qty: 0, tags: ['c'] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst meta = $derived({ t: b.length });</script><b title={typeof import.meta.dir}>{meta.t}</b>"
	],
	ef2: [
		"<script lang=\"ts\">let { items = [{ id: 1, name: 'Mouse', price: 10, qty: 2, tags: ['a','b'] }, { id: 2, name: 'Pad', price: 5, qty: 1, tags: [] }, { id: 3, name: 'Cam', price: 7, qty: 0, tags: ['c'] }], q = '', user = null, a = 1, b = 'x', n, t = true, f = false, o = { x: 1, y: { z: 'deep' } } } = $props();\nconst it = [1, 2, 3][Symbol.iterator](); const [skip] = it; const m = new Map(); m.set('k', 1); m.k = 2; const gone = delete o.x; const s3 = 'x' in o;</script>{m.get('k')}{m.k}{s3}"
	],
	q1: [
		"<script lang=\"ts\">class Todo { done = $state(false); text: string; label: string; constructor(text: string) { this.text = $state(text); this.label = $derived((this.done ? '[x] ' : '[ ] ') + this.text) } } const todo = new Todo('milk'); todo.done = true;</script>{todo.label}"
	],
	q2: [
		'<script lang="ts">class Cart { items; total; constructor(items) { this.items = $state(items); this.total = $derived.by(() => this.items.reduce((s, x) => s + x, 0)) } add = (x) => { this.items.push(x) } } const cart = new Cart([1]); cart.add(5);</script>{cart.total}'
	],
	q3: [
		'<script lang="ts">class Cart { items; total; constructor(items) { this.items = $state(items); this.total = $derived(this.items.length) } } const cart = new Cart([1]);</script>{cart.total}'
	],
	q4: [
		"<script lang=\"ts\">class Late { #b; a; constructor(get) { this.#b = $derived(get().name); this.a = $derived(this.#b + '!') } } let u = $state(null); const l = new Late(() => u); const ok = !!u;</script>{ok ? l.a : 'none'}"
	],
	q5: [
		'<script lang="ts">class Late { a; b = $state(1); constructor() { this.a = $derived(this.b); this.b = 4 } }</script>{new Late().a}'
	],
	q9: [
		'<script lang="ts">let a = $state(1); let { b, c } = $derived.by(() => ({ b: a, c: [a] })); a = 2; const w = [b, ...c]; b = 9;</script>{w.join()}{b}'
	],
	runes_in_place: [
		`<script>
	import { Sizes } from './counter.svelte';
	const { a = { b: 1 } } = $props();
	const sizes = new Sizes();
</script>
{JSON.stringify(sizes)} {sizes.still} {$state.snapshot(a).b}`,
		{}
	],
	snapshots: [
		`<script>
	const { list = [3, 1, 2] } = $props();
	class Money { cents = 5; say() { return 'no'; } }
	class Cart { items = [1]; toJSON() { return { items: this.items }; } }
	const cart = new Cart();
	const all = { list, cart, again: cart, money: new Money(), at: new Date(0), map: new Map([['a', list]]), set: new Set([1]), go: String, none: null, nothing: undefined, holes: [, 1] };
	all.self = all;
	const copy = $state.snapshot(all);
	copy.list.sort();
	const last = $state.snapshot((list.length, list)).reverse();
</script>
{list.join()} {last.join()} {copy.list.join()} {copy.self === copy} {copy.cart === copy.again} {copy.cart instanceof Cart} {typeof copy.money.say} {copy.money.cents} {copy.at.getTime()} {copy.map.get('a') === list} {copy.set.has(1)} {copy.go === String} {copy.none} {0 in copy.holes} {Object.keys(copy).join()}`,
		{}
	],
	no_semicolons: [
		`<script module>
	let runs = 0
	const go = () => () => runs++
	const theme = go()
	$effect.root(() => {})
</script>
{typeof theme} {runs}`,
		{}
	]
};
