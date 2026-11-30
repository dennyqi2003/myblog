[^Date]: 2025.02.03
[^Title]: λ-calculus与可计算性
[^Tag]: Informatics, Computation Theory, Lambda Calculus
[^Order]: 2

图灵证明了图灵机可计算的函数恰好就是能用$\lambda$-calculus定义的函数。在$\lambda$-calculus中，“计算”是通过$\beta$-conversion（对$\lambda$-term的局部改写）来完成的；而要在$\lambda$-calculus中表示自然数上的计算，往往需要让一个函数“递归”地调用它自身。下面我们将会定义递归函数(recursive functions)的概念，并证明一个数值函数是递归函数当且仅当它能用$\lambda$-term定义。

本文沿用《$\lambda$-calculus的语法》中的记号：$\equiv$表示（模$\alpha$的）语法相等，$=_\beta$表示$\beta$-conversion，$\lambda x_1\cdots x_n.M$表示$\lambda x_1(\lambda x_2(\cdots(\lambda x_nM)))$，apply左结合；$\textsf{I}\equiv\lambda x.x$，$\textsf{K}\equiv\lambda xy.x$，$\textsf{K}_\ast\equiv\lambda xy.y$。

## Combinators

“函数”一词是集合论或日常语言中的说法。在$\lambda$-calculus中，closed $\lambda$-term（即$\Lambda^0$中的元素）称为combinator(组合子)。例如，当$\text{FV}(M)\subseteq\{x_1,\cdots,x_n\}$时，$\lambda x_1\cdots x_n.M$就是一个combinator。

下面是几个常用的combinator：

- 记$\textsf{I}\equiv \lambda x.x$，这就是“恒等映射”。例如，$\textsf{I}M=_\beta M$；
- 记$\textsf{K}\equiv \lambda xy.x$，它用来取两个term中的前一个。例如，$\textsf{K}MN=_\beta M$；
- 记$\textsf{K}_\ast\equiv \lambda xy.y$，用来取两个term中的后一个。例如，$\textsf{K}_\ast MN=_\beta N$。

## 数学的$\lambda$-calculus表示

### 逻辑的表示(Logic)

我们可以用combinator来表示逻辑真和逻辑假：用combinator $\textsf{K}$表示逻辑真，用$\textsf{K}_\ast$表示逻辑假。记$\textsf{true}\equiv \textsf{K}$，$\textsf{false}\equiv \textsf{K}_\ast$。把$\textsf{true}$和$\textsf{false}$称为布尔值(Boolean values)。

假设一个$\lambda$-term $B$满足$B=_\beta\textsf{true}$或$B=_\beta\textsf{false}$，那么对于任意的$P,Q\in \Lambda$，$BPQ$就可以用来表示一个“if语句”`if B then P else Q`：

- 若$B=_\beta\textsf{true}$，则$BPQ=_\beta\textsf{true}PQ=_\beta P$；
- 若$B=_\beta\textsf{false}$，则$BPQ=_\beta\textsf{false}PQ=_\beta Q$。

有了布尔值和if语句，就可以表示逻辑联结词。令
$$
\textsf{not}\equiv\lambda x.x\,\textsf{false}\,\textsf{true},\qquad\textsf{and}\equiv\lambda xy.x\,y\,\textsf{false},\qquad\textsf{or}\equiv\lambda xy.x\,\textsf{true}\,y
$$
它们分别就是`if x then false else true`、`if x then y else false`、`if x then true else y`。验证真值表：

- $\textsf{not}\,\textsf{true}=_\beta\textsf{true}\,\textsf{false}\,\textsf{true}=_\beta\textsf{false}$，$\textsf{not}\,\textsf{false}=_\beta\textsf{false}\,\textsf{false}\,\textsf{true}=_\beta\textsf{true}$；
- $\textsf{and}\,\textsf{true}\,B=_\beta\textsf{true}\,B\,\textsf{false}=_\beta B$，$\textsf{and}\,\textsf{false}\,B=_\beta\textsf{false}\,B\,\textsf{false}=_\beta\textsf{false}$；
- $\textsf{or}\,\textsf{true}\,B=_\beta\textsf{true}\,\textsf{true}\,B=_\beta\textsf{true}$，$\textsf{or}\,\textsf{false}\,B=_\beta\textsf{false}\,\textsf{true}\,B=_\beta B$。

其中$B$取$\textsf{true}$或$\textsf{false}$，就得到了与、或的全部四种情况。同理，蕴含可以表示为$\textsf{imp}\equiv\lambda xy.x\,y\,\textsf{true}$（`if x then y else true`，即$\neg x\lor y$）。

注意$\textsf{and}\,\textsf{false}\,B=_\beta\textsf{false}$对任意的$\lambda$-term $B$都成立，即使$B$根本不是布尔值，甚至没有$\beta$-nf。也就是说，第一个参数为假时，第二个参数根本不会被用到，这就是编程语言中`&&`的“短路求值”。$\textsf{or}$同理。

至于存在量词$\exists$和全称量词$\forall$，它们需要一个取值范围。在$\lambda$-calculus中我们取自然数作为取值范围，所以要先表示自然数，还要用到后文的不动点定理。我们放在后文“谓词与量词的表示”一节中讨论。

### 自然数的表示(Numerals)

利用布尔值，我们可以表示有序对(ordered pair)。对于$M,N\in\Lambda$，记$[M,N]\equiv\lambda z.zMN$（由变量约定，$z\not\in\text{FV}(M)\cup\text{FV}(N)$），那么$[M,N]\textsf{true}=_\beta\textsf{true}MN=_\beta M$，$[M,N]\textsf{false}=_\beta\textsf{false}MN=_\beta N$。

利用有序对，我们可以表示自然数。首先，用$\textsf{I}\equiv\lambda x.x$表示$0$，记为$\lceil 0\rceil$；假设$n$表示为$\lceil n\rceil$，那么$n+1$表示为$\lceil n+1\rceil\equiv[\textsf{false},\lceil n\rceil]$。在这样的表示下，我们可以找到一个combinator用来表示自然数的后继(successor)：令$\textsf{S}^+ \equiv \lambda x.[\textsf{false},x]$，我们有$\textsf{S}^+ \lceil n\rceil=_\beta[\textsf{false},\lceil n\rceil] \equiv \lceil n+1\rceil$。

我们可以找到一个combinator用来表示前驱(predecessor)：令$\textsf{P}^-\equiv\lambda x.x\textsf{false}$，我们有$\textsf{P}^-\lceil n+1\rceil\equiv(\lambda x.x\textsf{false})[\textsf{false},\lceil n\rceil]=_\beta[\textsf{false},\lceil n\rceil]\textsf{false} =_\beta \lceil n\rceil$。（$\textsf{P}^-\lceil 0\rceil=_\beta\textsf{false}$不是一个numeral，但下面只会在$x\neq\lceil 0\rceil$时用到$\textsf{P}^-x$。）

还可以找到一个combinator用来判断一个数是否是$0$：只需令$\textsf{Zero}\equiv \lambda x.x\textsf{true}$，我们有$\textsf{Zero}\lceil 0\rceil \equiv (\lambda x.x\textsf{true})(\lambda x.x)=_\beta(\lambda x.x)\textsf{true}=_\beta\textsf{true}$，以及$\textsf{Zero}\lceil n+1\rceil\equiv(\lambda x.x\textsf{true})[\textsf{false},\lceil n\rceil]=_\beta[\textsf{false},\lceil n\rceil]\textsf{true}=_\beta\textsf{false}$。

### 数值函数的表示(Numeric Functions)

自然数上的$p$元函数$\varphi:\mathbb{N}^p\to \mathbb{N}$称为一个$p$-数值函数。对于一个$p$-数值函数$\varphi$，如果能找到一个combinator $F$满足：对于任意的$n_1,\cdots,n_p\in\mathbb{N}$，都有$F\lceil n_1\rceil\cdots \lceil n_p\rceil=_\beta\lceil\varphi(n_1,\cdots,n_p)\rceil$，就称$\varphi$是$\lambda$-definable的（或称$\varphi$ is $\lambda$-defined by $F$）。

## 递归函数(Recursive Functions)

下面三类数值函数称为initial functions(初始函数)：

- 投影函数$U_i^n(n_1,\cdots,n_n)=n_i$（$1\leq i\leq n$）；
- 后继函数$S^+(n)=n+1$；
- 零函数$Z(n)=0$。

它们都是$\lambda$-definable的：$U_i^n$由$\lambda x_1\cdots x_n.x_i$定义，$S^+$由$\textsf{S}^+$定义，$Z$由$\lambda x.\lceil 0\rceil$定义。

对于一个数值函数的集合$\mathcal{A}$，如果$\mathcal{A}$满足：$\forall p,m$，对任意的$\mathcal{A}$中的$p$-数值函数$\psi_1,\cdots,\psi_m$，以及$\mathcal{A}$中的$m$-数值函数$\chi$，复合函数$\varphi(n_1,\cdots,n_p)=\chi(\psi_1(n_1,\cdots,n_p),\cdots,\psi_m(n_1,\cdots,n_p))$也是$\mathcal{A}$中的一个$p$-数值函数，就称集合$\mathcal{A}$对复合封闭(closed under composition)。

对于一个数值函数的集合$\mathcal{A}$，如果$\mathcal{A}$满足：$\forall p$，对任意的$\mathcal{A}$中的$p$-数值函数$\chi$，以及$\mathcal{A}$中的$(p+2)$-数值函数$\psi$，由
$$
\varphi(0,n_1,\cdots,n_p)=\chi(n_1,\cdots,n_p),\qquad\varphi(k+1,n_1,\cdots,n_p)=\psi(\varphi(k,n_1,\cdots,n_p),k,n_1,\cdots,n_p)
$$
定义的$(p+1)$-数值函数$\varphi$始终满足$\varphi \in \mathcal{A}$，就称集合$\mathcal{A}$对原始递归封闭(closed under primitive recursion)。

对于一个数值函数的集合$\mathcal{A}$，如果$\mathcal{A}$满足：$\forall p$，对任意的$\mathcal{A}$中的$(p+1)$-数值函数$\chi$，其中$\chi$满足对任意的$n_1,\cdots,n_p\in \mathbb{N}$，存在$m$使得$\chi(n_1,\cdots,n_p,m)=0$，定义$p$-数值函数$\varphi(n_1,\cdots,n_p)=\mu m[\chi(n_1,\cdots,n_p,m)=0]$，即使得$\chi(n_1,\cdots,n_p,m)=0$成立的最小的$m$，若始终有$\varphi \in \mathcal{A}$，就称集合$\mathcal{A}$对取最小值封闭(closed under minimalization)。

定义数值函数集合$\mathcal{R}$，它是包含所有初始函数并且对复合、原始递归、取最小值封闭的最小集合。$\mathcal{R}$称为递归函数类，称$\mathcal{R}$中的函数为递归函数(recursive function)。由于取最小值时要求了“存在$m$”，这里的递归函数都是处处有定义的全函数。

如果去掉“对取最小值封闭”这一条，即包含所有初始函数并且对复合、原始递归封闭的最小集合，记为$\mathcal{PR}$，其中的函数称为原始递归函数(primitive recursive function)。显然$\mathcal{PR}\subseteq\mathcal{R}$。

## $\lambda$-definable函数与递归函数的等价性

记全体$\lambda$-definable的函数集合为$\Lambda_F$。我们已经证明，初始函数都是$\lambda$-definable的。如果我们能够证明$\Lambda_F$对复合、原始递归、取最小值封闭，就说明$\mathcal{R}\subseteq \Lambda_F$，也即递归函数一定是$\lambda$-definable的。下面我们就分别证明，$\Lambda_F$对复合、原始递归、取最小值封闭。

### $\Lambda_F$对复合封闭

即证$\forall p,m$，对任意的$\Lambda_F$中的$p$-数值函数$\psi_1,\cdots,\psi_m$，以及$\Lambda_F$中的$m$-数值函数$\chi$，复合函数$\chi(\psi_1(n_1,\cdots,n_p),\cdots,\psi_m(n_1,\cdots,n_p))$是$\lambda$-definable的。设$\psi_1,\cdots,\psi_m$分别由combinator $H_1,\cdots,H_m$定义，$\chi$由combinator $G$定义，那么可以写出combinator
$$
F\equiv \lambda x_1\cdots x_p.G(H_1x_1\cdots x_p)\cdots (H_mx_1\cdots x_p)
$$
于是$F\lceil n_1\rceil\cdots\lceil n_p\rceil=_\beta G(H_1\lceil n_1\rceil\cdots\lceil n_p\rceil)\cdots(H_m\lceil n_1\rceil\cdots\lceil n_p\rceil)=_\beta G\lceil\psi_1(\vec n)\rceil\cdots\lceil\psi_m(\vec n)\rceil=_\beta\lceil\chi(\psi_1(\vec n),\cdots,\psi_m(\vec n))\rceil$（$\vec n$是$n_1,\cdots,n_p$的简写），可见该复合函数能被$F$定义。因此$\Lambda_F$对复合封闭。

### $\Lambda_F$对原始递归封闭

即证$\forall p$，对任意的$\Lambda_F$中的$p$-数值函数$\chi$，以及$\Lambda_F$中的$(p+2)$-数值函数$\psi$，上面由原始递归定义的$(p+1)$-数值函数$\varphi$是$\lambda$-definable的。设$\psi$由combinator $H$定义，$\chi$由combinator $G$定义，现在我们要构造一个combinator $F$来定义$\varphi$。

对于$\varphi$这样的分段函数，需要用逻辑条件的$\lambda$表示。我们希望
$$
Fxy_1\cdots y_p=_\beta \textsf{Zero}\,x\,(Gy_1\cdots y_p)\,(H(F(\textsf{P}^- x)y_1\cdots y_p)(\textsf{P}^- x)y_1\cdots y_p)
$$
其中$\textsf{Zero}\,x$是一个布尔值：

- 如果为真（此时$x\equiv \lceil 0\rceil$）就取前项$Gy_1\cdots y_p$，
- 如果为假（$x\not\equiv \lceil 0\rceil$）就取后项$H(F(\textsf{P}^- x)y_1\cdots y_p)(\textsf{P}^- x)y_1\cdots y_p$。

我们注意到，正因为$\varphi$是递归定义的，所以我们写出的式子左右都包含$F$。所以刚才写出的式子不能作为$F$的构造式，而是一个关于$F$的“方程”。

把右边的式子记为$D(F,x,y_1,\cdots,y_p)$。只要$F=_\beta\lambda xy_1\cdots y_p.D(F,x,y_1,\cdots,y_p)$，上式就成立。而由$\beta$-axiom，右边$=_\beta(\lambda fxy_1\cdots y_p.D(f,x,y_1,\cdots,y_p))F$。把$\lambda fxy_1\cdots y_p.D(f,x,y_1,\cdots,y_p)$记为$M$，我们也就是要找到满足$F=_\beta MF$的$F$。令$F\equiv (\lambda z.M(zz))(\lambda z.M(zz))$，可以验证
$$
F\equiv(\lambda z.M(zz))(\lambda z.M(zz))=_\beta M((\lambda z.M(zz))(\lambda z.M(zz)))\equiv MF
$$
类比代数中$x=f(x)$的解称为$f$的不动点，这可以看作求$\lambda$-term $M$的不动点。从上述构造可以看出，对任意的$M\in\Lambda$都可以写出对应的$F$满足$MF=_\beta F$，这一结果称为不动点定理(Fixed Point Theorem)。把这一构造写成一个combinator，就是$\textsf{Y}\equiv\lambda f.(\lambda z.f(zz))(\lambda z.f(zz))$，它满足$\textsf{Y}M=_\beta M(\textsf{Y}M)$，称为不动点组合子(fixed point combinator)。

> 这与《哥德尔不完全性定理》中算术的不动点定理用的是同一种自指技巧：那里把编码为$n$的公式代入$n$自身，这里则是把$z$作用在$z$自身上（$zz$）。

最后验证$F$定义了$\varphi$。对$k$归纳：$F\lceil 0\rceil\lceil\vec n\rceil=_\beta\textsf{Zero}\lceil0\rceil(G\lceil\vec n\rceil)(\cdots)=_\beta G\lceil\vec n\rceil=_\beta\lceil\chi(\vec n)\rceil=\lceil\varphi(0,\vec n)\rceil$；而由$\textsf{Zero}\lceil k+1\rceil=_\beta\textsf{false}$，$\textsf{P}^-\lceil k+1\rceil=_\beta\lceil k\rceil$以及归纳假设，
$$
F\lceil k+1\rceil\lceil\vec n\rceil=_\beta H(F\lceil k\rceil\lceil\vec n\rceil)\lceil k\rceil\lceil\vec n\rceil=_\beta H\lceil\varphi(k,\vec n)\rceil\lceil k\rceil\lceil\vec n\rceil=_\beta\lceil\psi(\varphi(k,\vec n),k,\vec n)\rceil=\lceil\varphi(k+1,\vec n)\rceil
$$
（这里$\lceil\vec n\rceil$是$\lceil n_1\rceil\cdots\lceil n_p\rceil$的简写。）因此$\Lambda_F$对原始递归封闭。

### $\Lambda_F$对取最小值封闭

即证$\forall p$，对任意的$\Lambda_F$中满足上述存在性条件的$(p+1)$-数值函数$\chi$，$p$-数值函数$\varphi(n_1,\cdots,n_p)=\mu m[\chi(n_1,\cdots,n_p,m)=0]$是$\lambda$-definable的。设$\chi$由combinator $G$定义。

我们这样构造用来表示$\varphi$的combinator $F$：首先构造一个combinator $H$，对于$Hx_1\cdots x_p y$，判断$Gx_1\cdots x_py$是否为$\lceil 0\rceil$，如果是则返回$y$，否则返回$Hx_1\cdots x_p(\textsf{S}^+ y)$。用逻辑条件容易写出这个要求：
$$
Hx_1\cdots x_py=_\beta\textsf{Zero}(Gx_1\cdots x_p y)\,y\,(Hx_1\cdots x_p(\textsf{S}^+ y))
$$
我们要再次用到不动点定理。令$E(H,x_1,\cdots,x_p,y)\equiv \textsf{Zero}(Gx_1\cdots x_p y)\,y\,(Hx_1\cdots x_p(\textsf{S}^+ y))$，那么只需$H =_\beta (\lambda hx_1\cdots x_p y.E(h,x_1,\cdots,x_p,y))H$，由不动点定理可以解出$H$。于是令$F\equiv \lambda x_1\cdots x_p.Hx_1\cdots x_p\lceil 0\rceil$。

验证：记$m_0=\varphi(\vec n)$。对每个$m<m_0$有$\chi(\vec n,m)\neq0$，所以$H\lceil\vec n\rceil\lceil m\rceil=_\beta H\lceil\vec n\rceil\lceil m+1\rceil$；而$\chi(\vec n,m_0)=0$，所以$H\lceil\vec n\rceil\lceil m_0\rceil=_\beta\lceil m_0\rceil$。于是
$$
F\lceil\vec n\rceil=_\beta H\lceil\vec n\rceil\lceil 0\rceil=_\beta H\lceil\vec n\rceil\lceil 1\rceil=_\beta\cdots=_\beta H\lceil\vec n\rceil\lceil m_0\rceil=_\beta\lceil m_0\rceil
$$
这是一条有限长的等式链，正是存在性条件保证了它的有限性。因此$\Lambda_F$对取最小值封闭。

至此证明了$\mathcal{R}\subseteq\Lambda_F$。

### $\Lambda_F\subseteq \mathcal{R}$

反过来，每个$\lambda$-definable的函数也都是递归函数，即$\Lambda_F\subseteq\mathcal{R}$。证明的思路是：对$\lambda$-term做哥德尔编码，把“搜索一条从$F\lceil n_1\rceil\cdots\lceil n_p\rceil$归约到某个numeral $\lceil m\rceil$的序列”写成一次取最小值。证明需要用到Church-Rosser定理，它保证这样的搜索一定成功，并且找到的$m$唯一。因此我们把这个证明放在下一篇《$\lambda$-calculus的归约》中，在那里证明Church-Rosser定理之后给出。

这样我们最终得到$\Lambda_F=\mathcal{R}$，也即$\forall \varphi$，$\varphi$是$\lambda$-definable的当且仅当$\varphi\in \mathcal{R}$。这一结果最早由Kleene于1936年证明。

## 谓词与量词的表示

### 谓词(Predicates)

自然数上的$p$元关系$R\subseteq\mathbb{N}^p$也称为$p$元谓词。对于一个$p$元谓词$R$，如果能找到一个combinator $P$满足：对于任意的$n_1,\cdots,n_p\in\mathbb{N}$，$R(n_1,\cdots,n_p)$成立时$P\lceil n_1\rceil\cdots\lceil n_p\rceil=_\beta\textsf{true}$，不成立时$P\lceil n_1\rceil\cdots\lceil n_p\rceil=_\beta\textsf{false}$，就称$R$是$\lambda$-definable的（或称$R$ is $\lambda$-defined by $P$）。例如，谓词“$n=0$”由$\textsf{Zero}$定义。

谓词与数值函数通过特征函数相互转化。记$R$的特征函数为$\chi_R$（$R$成立时取$0$，否则取$1$）。

- 若$R$由$P$定义，则$\chi_R$由$\lambda x_1\cdots x_p.Px_1\cdots x_p\lceil 0\rceil\lceil 1\rceil$定义；
- 反过来，若$\chi_R$由$C$定义，则$R$由$\lambda x_1\cdots x_p.\textsf{Zero}(Cx_1\cdots x_p)$定义。

所以由$\Lambda_F=\mathcal{R}$，一个谓词是$\lambda$-definable的，当且仅当它的特征函数是递归函数。

由逻辑联结词的表示立即可知，$\lambda$-definable的谓词对$\neg,\land,\lor$封闭：若$R,S$分别由$P,Q$定义，那么$\neg R$由$\lambda\vec x.\textsf{not}(P\vec x)$定义，$R\land S$由$\lambda\vec x.\textsf{and}(P\vec x)(Q\vec x)$定义，$R\lor S$由$\lambda\vec x.\textsf{or}(P\vec x)(Q\vec x)$定义（$\vec x$是$x_1\cdots x_p$的简写）。

### 有界量词(Bounded Quantifiers)

设$(p+1)$元谓词$R(n_1,\cdots,n_p,m)$由$P$定义。考虑$(p+1)$元谓词“$\exists m<k.R(\vec n,m)$”（以$k,\vec n$为参数）。它满足递归关系：
$$
\exists m<0.R(\vec n,m)\text{ 不成立},\qquad\exists m<k+1.R(\vec n,m)\iff(\exists m<k.R(\vec n,m))\lor R(\vec n,k)
$$
这和原始递归完全一样。所以我们希望构造一个combinator $\textsf{E}$满足
$$
\textsf{E}\,x\,\vec y=_\beta\textsf{Zero}\,x\,\textsf{false}\,\big(\textsf{or}\,(\textsf{E}(\textsf{P}^-x)\vec y)\,(P\vec y(\textsf{P}^-x))\big)
$$
由不动点定理，令$\textsf{E}\equiv\textsf{Y}(\lambda ex\vec y.\textsf{Zero}\,x\,\textsf{false}\,(\textsf{or}\,(e(\textsf{P}^-x)\vec y)\,(P\vec y(\textsf{P}^-x))))$即可。对$k$归纳验证：

- $\textsf{E}\lceil 0\rceil\lceil\vec n\rceil=_\beta\textsf{false}$；
- $\textsf{E}\lceil k+1\rceil\lceil\vec n\rceil=_\beta\textsf{or}\,(\textsf{E}\lceil k\rceil\lceil\vec n\rceil)\,(P\lceil\vec n\rceil\lceil k\rceil)$，由归纳假设，它恰好在$\exists m<k+1.R(\vec n,m)$成立时$=_\beta\textsf{true}$，否则$=_\beta\textsf{false}$。

因此$\exists m<k.R(\vec n,m)$由$\textsf{E}$定义。

全称量词同理：把$\textsf{false}$换成$\textsf{true}$，$\textsf{or}$换成$\textsf{and}$，就得到定义$\forall m<k.R(\vec n,m)$的combinator：
$$
\textsf{A}\,x\,\vec y=_\beta\textsf{Zero}\,x\,\textsf{true}\,\big(\textsf{and}\,(\textsf{A}(\textsf{P}^-x)\vec y)\,(P\vec y(\textsf{P}^-x))\big)
$$
也可以直接利用$\forall m<k.R\iff\neg\exists m<k.\neg R$，由$\textsf{E}$和$\textsf{not}$得到。总之，$\lambda$-definable的谓词对有界量词封闭。

### 无界量词(Unbounded Quantifiers)

对于无界的$\exists m.R(\vec n,m)$，自然的想法是仿照取最小值的构造，从$m=0$开始逐个检查：构造$\textsf{S}$满足
$$
\textsf{S}\,\vec y\,m=_\beta P\vec y\,m\,\textsf{true}\,(\textsf{S}\,\vec y\,(\textsf{S}^+m))
$$
（由不动点定理可解出$\textsf{S}$），再令$\textsf{E}_\infty\equiv\lambda\vec y.\textsf{S}\,\vec y\,\lceil 0\rceil$。如果存在$m$使$R(\vec n,m)$成立，设最小的这样的$m$为$m_0$，那么
$$
\textsf{E}_\infty\lceil\vec n\rceil=_\beta\textsf{S}\lceil\vec n\rceil\lceil 0\rceil=_\beta\textsf{S}\lceil\vec n\rceil\lceil 1\rceil=_\beta\cdots=_\beta\textsf{S}\lceil\vec n\rceil\lceil m_0\rceil=_\beta\textsf{true}
$$
但如果不存在这样的$m$，这条等式链就会无穷延伸下去，永远得不到一个布尔值：搜索永远不会结束。与取最小值不同，这里没有“存在性条件”来保证搜索终止。

这不是这个构造的缺陷。一般地，不存在一种办法能从定义$R$的$P$得到定义$\exists m.R$的combinator，因为$\lambda$-definable的谓词对无界量词并不封闭。回忆《哥德尔不完全性定理》中的停机问题：谓词“程序$P$在输入空串时$s$步之内停机”是可判定的（模拟$s$步即可），但在它前面加上无界的$\exists s$，就得到了不可判定的$\Pi_{\text{halt}}'$。由$\Lambda_F=\mathcal{R}$以及递归函数与寄存器机可计算函数的等价性（这里不证明），$\lambda$-definable的谓词恰好就是可判定的谓词。因此如果$\lambda$-definable的谓词对无界$\exists$封闭，停机问题就会是可判定的，矛盾。

上面的$\textsf{E}_\infty$所能做到的，正好对应“可枚举”而非“可判定”：$\exists m.R$成立时它在有限步内给出$\textsf{true}$，不成立时它永远不停。对偶地，对于$\forall m.R$，我们只能在它不成立时，通过找到一个反例在有限步内给出$\textsf{false}$。

> 这也解释了一阶逻辑那边的现象：在《哥德尔不完全性定理》中，$\text{Th}(\mathfrak{N})$之所以不可判定，正是因为算术公式里可以出现无界的$\exists,\forall$。如果只允许有界量词，得到的公式的真假都是可以机械判定的。

## 参考文献

[1] H. Barendregt, E. Barendsen: *Introduction to Lambda Calculus*

[2] S. C. Kleene: *λ-definability and recursiveness*, Duke Mathematical Journal, 1936

[3] Stanford Encyclopedia of Philosophy: [The Lambda Calculus — Recursive functions](https://plato.stanford.edu/archives/spr2013/entries/lambda-calculus/recursive-functions.html)
