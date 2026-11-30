[^Date]: 2025.02.05
[^Title]: λ-calculus的归约
[^Tag]: Informatics, Computation Theory, Lambda Calculus
[^Order]: 3

在《$\lambda$-calculus的语法》中，我们定义了$\beta$-conversion“$=_\beta$”：它是包含$\beta$-axiom的最小的同余关系，因此具有对称性。这就意味着，我们不仅可以说$(\lambda x.xx)N=_\beta NN$，根据对称性也可以说$NN=_\beta(\lambda x.xx)N$。前者是一种“演算”，后者听上去却很奇怪，与其说是“演算”，它更像是一种“构造”。作为演算规则，$\beta$-axiom本身有一个自然的方向：它总是把形如$(\lambda xM)N$的项“化简”为$M[x:=N]$，而$=_\beta$抹去了这个方向。因此我们意识到，何为“化简”还没有得到严格的定义。我们应当在集合$\Lambda$上严格定义一个有方向的二元关系，来描述“化简”。

## 归约(Reduction)

由于我们已经把$\alpha$-equivalence处理为语法上的约定（$\Lambda$是$\alpha$-等价类的集合，并且总是按照变量约定选取代表元，避免受限变量与自由变量重名），$\lambda$-calculus中唯一的演算规则就是对$\lambda$-term整体或其某一局部使用$\beta$-axiom。我们定义符号$\to_\beta$表示“单步$\beta$-reduction”：

- 对任意的$\lambda$-term $M,N$和变量$x$，$(\lambda x.M)N\to_\beta M[x:=N]$；
- 对任意的$\lambda$-term $M,N,Z$，如果$M\to_\beta N$，那么$ZM\to_\beta ZN$；
- 对任意的$\lambda$-term $M,N,Z$，如果$M\to_\beta N$，那么$MZ\to_\beta NZ$；
- 对任意的$\lambda$-term $M,N$和变量$x$，如果$M\to_\beta N$，那么$\lambda x.M\to_\beta \lambda x.N$；

也即，$\to_\beta$是$\beta$-axiom的相容闭包。

基于单步$\beta$-reduction，可以定义多步$\beta$-reduction（或简称$\beta$-reduction），用符号$\twoheadrightarrow_\beta$表示（多步包括0步）：

- 对任意的$\lambda$-term $M$，$M\twoheadrightarrow_\beta M$；（0步）
- 对任意的$\lambda$-term $M,N$，如果$M\to_\beta N$，那么$M\twoheadrightarrow_\beta N$；（单步）
- 对任意的$\lambda$-term $M,N,L$，如果$M\twoheadrightarrow_\beta N,N\twoheadrightarrow_\beta L$，那么$M\twoheadrightarrow_\beta L$；

> 多步$\beta$-reduction满足自反和传递，而不满足对称。满足自反和传递的关系称为预序(preorder)。此外，$\twoheadrightarrow_\beta$也满足相容性：若$M\twoheadrightarrow_\beta N$，则$ZM\twoheadrightarrow_\beta ZN$，$MZ\twoheadrightarrow_\beta NZ$，$\lambda x.M\twoheadrightarrow_\beta\lambda x.N$（对步数归纳即可）。注意它不是同余关系：同余关系要求是等价关系，而$\twoheadrightarrow_\beta$不满足对称性。

最后，基于多步$\beta$-reduction重新刻画$\beta$-conversion $=_\beta$：

- 对任意的$\lambda$-term $M,N$，如果$M\twoheadrightarrow_\beta N$，那么$M=_\beta N$；
- 对任意的$\lambda$-term $M,N$，如果$M =_\beta N$，那么$N=_\beta M$；
- 对任意的$\lambda$-term $M,N,L$，如果$M=_\beta N,N=_\beta L$，那么$M=_\beta L$；

这样定义的$=_\beta$与《$\lambda$-calculus的语法》中的$=_\beta$是同一个关系。

- 一方面，这里的$=_\beta$包含$\beta$-axiom，是等价关系，并且满足相容性（因为$\twoheadrightarrow_\beta$满足相容性，而取对称闭包、传递闭包都保持相容性）；而《语法》中的$=_\beta$是满足这些条件的最小关系，所以后者包含于前者。
- 另一方面，这里$=_\beta$的每条定义规则在《语法》中的$=_\beta$下都成立，所以前者包含于后者。

总结起来，三个关系是一步步由$\beta$-axiom生成的：$\beta$-axiom $\xrightarrow{\text{相容闭包}}$ $\to_\beta$ $\xrightarrow{\text{自反传递闭包}}$ $\twoheadrightarrow_\beta$ $\xrightarrow{\text{对称传递闭包}}$ $=_\beta$。

下面的图片清晰展示了$\beta$-reduction和$\beta$-conversion之间的区别：图中一个箭头表示单步$\beta$-reduction，同一直线上的箭头可以连成一个多步$\beta$-reduction。而在忽略掉箭头的有向性只关注两个点之间的连通，就表示$\beta$-conversion。

<center><img src="../../image/beta_conversion.gif" alt="image-20250205014522060" style="zoom:33%;" /></center>

## Church-Rosser定理

为了方便讨论，我们把形如$(\lambda x M)N$的$\lambda$-term称为一个$\beta$-redex（“形如”的意思是：$\lambda$-term $Z$满足存在$\lambda$-term $M,N$使得$Z\equiv (\lambda xM)N$），$M[x:=N]$称为它的contractum。如果一个$\lambda$-term不含任何$\beta$-redex作为subterm，就称它为一个$\beta$-normal form（简称$\beta$-nf）。

容易理解，一个$\beta$-redex会被$\beta$-reduction“化简”，而$\beta$-normal form不能再继续化简。一个$\beta$-nf已经是“最简式”了：如果$M$是$\beta$-nf，那么对任意$N$，如果$M\twoheadrightarrow_\beta N$，则$M\equiv N$。

> [!NOTE]
> 每一个单步$M\to_\beta N$都是在$M$的某个subterm上收缩一个$\beta$-redex（对$\to_\beta$的定义归纳），而$\beta$-nf不含$\beta$-redex，所以不存在$N$使$M\to_\beta N$。于是$M\twoheadrightarrow_\beta N$只能是0步，即$M\equiv N$。（严格地说，对$\twoheadrightarrow_\beta$的定义归纳：0步的情况显然；单步的情况不可能发生；若$M\twoheadrightarrow_\beta N'$且$N'\twoheadrightarrow_\beta N$，由归纳假设$N'\equiv M$仍是$\beta$-nf，再由归纳假设$N\equiv N'\equiv M$。）

每一步$\beta$-reduction会消去一个$\beta$-redex，但同时可能产生新的$\beta$-redex（例如$N$被复制进$M$中多个位置时），所以$\beta$-reduction不一定会在有限步内结束。自然的问题是：在$\lambda$-calculus这个形式系统中，对于一个term，$\beta$-reduction是否会在有限步内结束？如果采取不同的顺序做$\beta$-reduction，得到的“化简结果”是否唯一？也就是我们要研究$\beta$-reduction的性质。

人们发现，$\beta$-reduction的性质很大程度上基于Church-Rosser定理。这个定理表述如下：对于$\lambda$-term $M,N_1,N_2$，如果有$M\twoheadrightarrow_\beta N_1,M\twoheadrightarrow_\beta N_2$，那么一定存在$\lambda$-term $N_3$满足$N_1\twoheadrightarrow_\beta N_3,N_2\twoheadrightarrow_\beta N_3$。Church-Rosser定理可以用下面的图片清晰地展示：

<center><img src="../../image/church_rosser_thm.gif" alt="image-20250205015736469" style="zoom: 33%;" /></center>

### Church-Rosser定理的证明

Church-Rosser定理说的是$\twoheadrightarrow_\beta$具有“菱形性质(diamond property)”：称二元关系$\rhd$具有菱形性质，如果对任意$M\rhd N_1$，$M\rhd N_2$，都存在$L$使得$N_1\rhd L$，$N_2\rhd L$。

一个自然的想法是先证明单步$\to_\beta$具有菱形性质，再像铺瓷砖一样拼出$\twoheadrightarrow_\beta$的菱形。但$\to_\beta$并不具有菱形性质。例如记$\textsf{I}\equiv\lambda y.y$，$M\equiv(\lambda x.xx)(\textsf{I}\textsf{I})$，那么
$$
M\to_\beta (\textsf{I}\textsf{I})(\textsf{I}\textsf{I}),\qquad M\to_\beta(\lambda x.xx)\textsf{I}
$$
后者再走一步就得到$\textsf{I}\textsf{I}$，而前者要走两步（分别收缩两个$\textsf{I}\textsf{I}$）才能到达$\textsf{I}\textsf{I}$。问题出在：$\beta$-redex $(\lambda x.M)N$会把$N$复制到$M$中多个位置，于是$N$里面的一个redex被复制成了多个，一步收缩不完。

解决办法是引入“平行归约(parallel reduction)”，允许一步之内同时收缩任意多个已经存在的redex。这一证明方法属于Tait和Martin-Löf，下面证明菱形性质时用到的$M^\ast$属于Takahashi。

**平行归约。** 定义$\Lambda$上的二元关系$\twoheadrightarrow_1$：

- (P1) $x\twoheadrightarrow_1 x$；
- (P2) 如果$M\twoheadrightarrow_1 M'$，那么$\lambda x.M\twoheadrightarrow_1\lambda x.M'$；
- (P3) 如果$M\twoheadrightarrow_1 M'$，$N\twoheadrightarrow_1 N'$，那么$MN\twoheadrightarrow_1 M'N'$；
- (P4) 如果$M\twoheadrightarrow_1 M'$，$N\twoheadrightarrow_1 N'$，那么$(\lambda x.M)N\twoheadrightarrow_1 M'[x:=N']$；

直观上，$M\twoheadrightarrow_1 M'$表示：在$M$中任选一些redex（可以一个也不选），把它们“同时”收缩。在上面的例子中，$(\textsf{I}\textsf{I})(\textsf{I}\textsf{I})\twoheadrightarrow_1\textsf{I}\textsf{I}$只需一步。

由定义可以直接看出一个“反演”性质：如果$\lambda x.P\twoheadrightarrow_1 R$，那么$R\equiv\lambda x.P'$且$P\twoheadrightarrow_1P'$，因为四条规则中只有(P2)的左边是一个abstraction。

**引理1.** 对任意$M$，$M\twoheadrightarrow_1 M$。（对$M$的结构归纳，用(P1)(P2)(P3)。）

**引理2.** $\to_\beta\ \subseteq\ \twoheadrightarrow_1\ \subseteq\ \twoheadrightarrow_\beta$。因此$M\twoheadrightarrow_\beta N$当且仅当存在有限序列$M\equiv M_0\twoheadrightarrow_1 M_1\twoheadrightarrow_1\cdots\twoheadrightarrow_1 M_k\equiv N$，也即$\twoheadrightarrow_\beta$是$\twoheadrightarrow_1$的传递闭包。

> [!NOTE]
> 先证$\to_\beta\subseteq\twoheadrightarrow_1$，对$\to_\beta$的定义归纳。
>
> - 若$(\lambda x.M)N\to_\beta M[x:=N]$，由引理1，$M\twoheadrightarrow_1M$，$N\twoheadrightarrow_1N$，再由(P4)得$(\lambda x.M)N\twoheadrightarrow_1M[x:=N]$；
> - 若$ZM\to_\beta ZN$是因为$M\to_\beta N$，由归纳假设$M\twoheadrightarrow_1N$，又$Z\twoheadrightarrow_1Z$，由(P3)得$ZM\twoheadrightarrow_1ZN$；
> - 其余两条相容性规则同理。
>
> 再证$\twoheadrightarrow_1\subseteq\twoheadrightarrow_\beta$，对$\twoheadrightarrow_1$的定义归纳。
>
> - (P1)显然；
> - (P2)(P3)由$\twoheadrightarrow_\beta$的相容性得到；
> - (P4)：由归纳假设和$\twoheadrightarrow_\beta$的相容性，$(\lambda x.M)N\twoheadrightarrow_\beta(\lambda x.M')N'\to_\beta M'[x:=N']$。
>
> 最后，由于每个$\to_\beta$都是$\twoheadrightarrow_1$，且$\twoheadrightarrow_1$自反，所以一条$\twoheadrightarrow_\beta$可以写成一列$\twoheadrightarrow_1$；反过来由$\twoheadrightarrow_\beta$的传递性，一列$\twoheadrightarrow_1$是一条$\twoheadrightarrow_\beta$。

**引理3（代换引理）.** 若$y\neq x$且$y\not\in\text{FV}(N)$，则
$$
P[y:=Q][x:=N]\equiv P[x:=N][y:=Q[x:=N]]
$$

> [!NOTE]
> 对$P$的结构归纳。
>
> - 若$P\equiv x$，左边$\equiv N$，右边$\equiv N[y:=Q[x:=N]]\equiv N$（因为$y\not\in\text{FV}(N)$，对$N$中没有自由出现的变量做代换不改变$N$）；
> - 若$P\equiv y$，两边都$\equiv Q[x:=N]$；
> - 若$P$是其他变量$z$，两边都$\equiv z$；
> - 若$P$是应用，由归纳假设即得；
> - 若$P\equiv\lambda z.P_1$，由变量约定$z$不是$x,y$且不在$N,Q$中自由出现，由归纳假设即得。

**引理4.** 若$M\twoheadrightarrow_1M'$，$N\twoheadrightarrow_1N'$，则$M[x:=N]\twoheadrightarrow_1M'[x:=N']$。

> [!NOTE]
> 对$M\twoheadrightarrow_1M'$的推导归纳。由变量约定，下面出现的受限变量$y$都不是$x$，且不在$N,N'$中自由出现。
>
> - (P1)：$M\equiv M'\equiv z$。若$z\equiv x$，结论就是$N\twoheadrightarrow_1N'$；否则结论是$z\twoheadrightarrow_1z$。
> - (P2)：$M\equiv\lambda y.P$，$M'\equiv\lambda y.P'$，$P\twoheadrightarrow_1P'$。由归纳假设$P[x:=N]\twoheadrightarrow_1P'[x:=N']$，再由(P2)得$\lambda y.P[x:=N]\twoheadrightarrow_1\lambda y.P'[x:=N']$。
> - (P3)：由归纳假设和(P3)即得。
> - (P4)：$M\equiv(\lambda y.P)Q$，$M'\equiv P'[y:=Q']$，$P\twoheadrightarrow_1P'$，$Q\twoheadrightarrow_1Q'$。由归纳假设$P[x:=N]\twoheadrightarrow_1P'[x:=N']$，$Q[x:=N]\twoheadrightarrow_1Q'[x:=N']$，再由(P4)，
> $$
> M[x:=N]\equiv(\lambda y.P[x:=N])(Q[x:=N])\twoheadrightarrow_1 P'[x:=N'][y:=Q'[x:=N']]\equiv P'[y:=Q'][x:=N']\equiv M'[x:=N']
> $$
> 其中倒数第二步用了引理3。

**完全展开(complete development)。** 对$M$的结构归纳地定义$M^\ast$，它表示把$M$中所有已经存在的redex同时收缩的结果：

- $x^\ast\equiv x$；
- $(\lambda x.M)^\ast\equiv\lambda x.M^\ast$；
- $(MN)^\ast\equiv M^\ast N^\ast$，如果$M$不是abstraction；
- $((\lambda x.M)N)^\ast\equiv M^\ast[x:=N^\ast]$。

**引理5.** 若$M\twoheadrightarrow_1N$，则$N\twoheadrightarrow_1M^\ast$。

> [!NOTE]
> 对$M\twoheadrightarrow_1N$的推导归纳。
>
> - (P1)：$M\equiv N\equiv x$，而$x^\ast\equiv x$，由(P1)即得。
> - (P2)：$M\equiv\lambda x.P$，$N\equiv\lambda x.P'$，$P\twoheadrightarrow_1P'$。由归纳假设$P'\twoheadrightarrow_1P^\ast$，由(P2)得$N\twoheadrightarrow_1\lambda x.P^\ast\equiv M^\ast$。
> - (P3)：$M\equiv PQ$，$N\equiv P'Q'$，$P\twoheadrightarrow_1P'$，$Q\twoheadrightarrow_1Q'$。由归纳假设$P'\twoheadrightarrow_1P^\ast$，$Q'\twoheadrightarrow_1Q^\ast$。若$P$不是abstraction，$M^\ast\equiv P^\ast Q^\ast$，由(P3)即得。若$P\equiv\lambda x.P_0$，由反演性质$P'\equiv\lambda x.P_0'$，又$P^\ast\equiv\lambda x.P_0^\ast$，再对$P'\twoheadrightarrow_1P^\ast$用反演性质得$P_0'\twoheadrightarrow_1P_0^\ast$。于是由(P4)，$N\equiv(\lambda x.P_0')Q'\twoheadrightarrow_1P_0^\ast[x:=Q^\ast]\equiv M^\ast$。
> - (P4)：$M\equiv(\lambda x.P)Q$，$N\equiv P'[x:=Q']$，$P\twoheadrightarrow_1P'$，$Q\twoheadrightarrow_1Q'$。由归纳假设$P'\twoheadrightarrow_1P^\ast$，$Q'\twoheadrightarrow_1Q^\ast$，由引理4得$N\equiv P'[x:=Q']\twoheadrightarrow_1P^\ast[x:=Q^\ast]\equiv M^\ast$。

由引理5立即得到：$\twoheadrightarrow_1$具有菱形性质。因为若$M\twoheadrightarrow_1N_1$，$M\twoheadrightarrow_1N_2$，取$L\equiv M^\ast$即有$N_1\twoheadrightarrow_1L$，$N_2\twoheadrightarrow_1L$。与$\to_\beta$不同，这里的$L$不依赖于$N_1,N_2$：$M^\ast$是$M$的任何一次平行归约都能追上的“公共目标”。

**引理6（铺瓷砖）.** 若二元关系$\rhd$具有菱形性质，那么它的传递闭包$\rhd^+$也具有菱形性质。

> [!NOTE]
> 记$\rhd^n$为连续走$n$步$\rhd$。先对$n$归纳证明：若$M\rhd N_1$，$M\rhd^nN_2$，则存在$L$使得$N_1\rhd^nL$，$N_2\rhd L$。$n=1$就是菱形性质。设$M\rhd^nN_2'\rhd N_2$，由归纳假设存在$L'$使得$N_1\rhd^nL'$，$N_2'\rhd L'$；再对$N_2'\rhd L'$，$N_2'\rhd N_2$用菱形性质，得到$L$使得$L'\rhd L$，$N_2\rhd L$。于是$N_1\rhd^{n+1}L$。
>
> 再对$m$归纳证明：若$M\rhd^mN_1$，$M\rhd^nN_2$，则存在$L$使得$N_1\rhd^nL$，$N_2\rhd^mL$。$m=1$就是上一段的结论。设$M\rhd N_1'\rhd^{m}N_1$，由上一段，存在$L'$使得$N_1'\rhd^nL'$，$N_2\rhd L'$；再对$N_1'\rhd^mN_1$，$N_1'\rhd^nL'$用归纳假设，得到$L$使得$N_1\rhd^nL$，$L'\rhd^mL$。于是$N_2\rhd^{m+1}L$。

这个证明就是把一个个小菱形拼成一张$m\times n$的网格，如同铺瓷砖。

**Church-Rosser定理的证明.** 由引理2，$\twoheadrightarrow_\beta$是$\twoheadrightarrow_1$的传递闭包；由引理5，$\twoheadrightarrow_1$具有菱形性质；由引理6，$\twoheadrightarrow_\beta$具有菱形性质。这正是Church-Rosser定理。证毕。

### Church-Rosser定理的推论

根据Church-Rosser定理我们可以得到以下结论：如果$M=_\beta N$，那么存在$L$满足$M\twoheadrightarrow_\beta L,N\twoheadrightarrow_\beta L$。

> [!NOTE]
> 证明如下：依据$=_\beta$的定义归纳。
>
> - 若$M=_\beta N$是因为$M\twoheadrightarrow_\beta N$，那么取$L\equiv N$即可；
> - 若$M=_\beta N$是因为$N=_\beta M$，那么由归纳假设可证；
> - 若$M=_\beta N$是因为存在$N'$使得$M=_\beta N',N'=_\beta N$，那么由归纳假设可以找到$L_1$满足$M\twoheadrightarrow_\beta L_1,N'\twoheadrightarrow_\beta L_1$，$L_2$满足$N'\twoheadrightarrow_\beta L_2,N\twoheadrightarrow_\beta L_2$。根据$N'\twoheadrightarrow_\beta L_1,N'\twoheadrightarrow_\beta L_2$，由Church-Rosser定理可知存在$L$满足$L_1\twoheadrightarrow_\beta L,L_2\twoheadrightarrow_\beta L$。因此$M\twoheadrightarrow_\beta L,N\twoheadrightarrow_\beta L$。

该证明可以由下面的图片清晰展示：

<center><img src="../../image/church_rosser_col1_pf.gif" alt="image-20250205022431151" style="zoom:33%;" /></center>

下面我们证明，一个$\lambda$-term至多只能“化简”得到一个$\beta$-nf：如果$M=_\beta N_1,M=_\beta N_2$且$N_1,N_2$都是$\beta$-nf，那么$N_1\equiv N_2$。

> [!NOTE]
> 由$\beta$-conversion的对称性与传递性可知$N_1=_\beta N_2$，那么由上面的推论可知存在$L$使得$N_1\twoheadrightarrow_\beta L,N_2\twoheadrightarrow_\beta L$。而$N_1,N_2$是$\beta$-nf意味着它们已经是“最简式”，不能再由$\beta$-reduction到达一个与其不相同的term，因此$N_1\equiv L,N_2\equiv L$，也即$N_1\equiv N_2$。

由此还可以得到：如果$M=_\beta N$且$N$是$\beta$-nf，那么$M\twoheadrightarrow_\beta N$。（由推论存在$L$使$M\twoheadrightarrow_\beta L$，$N\twoheadrightarrow_\beta L$，而$N$是$\beta$-nf，所以$L\equiv N$。）

这样就回答了我们的问题：如果一个$\lambda$-term能归约到$\beta$-nf，那么无论采取什么样的归约顺序，只要得到了$\beta$-nf，这个$\beta$-nf就是唯一的。如果两个$\lambda$-term之间能够做$\beta$-conversion（$=_\beta$），并且其中一个有$\beta$-nf，那么它们都能$\beta$-reduce到同一个$\beta$-nf。

从逻辑系统的角度看，这还能用来说明$\lambda$-calculus是一个一致(consistent)的系统：证明一致性，只需证明该系统存在一个无法证明的等式。由于存在两个不同的$\beta$-nf，比如真和假，$\lambda xy.x$和$\lambda xy.y$，一定有$\lambda xy.x\neq_\beta \lambda xy.y$。否则它们作为两个互相$\beta$-conversion的$\beta$-nf必须满足$\equiv$，矛盾。同理，《$\lambda$-calculus与可计算性》中的numeral都是$\beta$-nf（$\lceil 0\rceil\equiv\lambda x.x$不含redex；$\lceil n+1\rceil\equiv\lambda z.z\textsf{K}_\ast\lceil n\rceil$的函数体以变量$z$开头，也不含redex），并且互不相同，所以当$m\neq n$时$\lceil m\rceil\neq_\beta\lceil n\rceil$。

### Normalization Theorem

然而，一个$\lambda$-term的$\beta$-reduction有可能是不终止的（无穷次reduce）。仿照不动点定理的构造，可以令$\Omega\equiv(\lambda x.xx)(\lambda x.xx)$。$\Omega$只含一个$\beta$-redex，即它自身，并且$\Omega\to_\beta \Omega$。所以$\Omega$只能归约到它自身，而$\Omega$不是$\beta$-nf，因此$\Omega$无法reduce到任何$\beta$-nf。

另一方面，每一步选择哪一个subterm做$\beta$-reduction是一个关键的问题。存在这样的情况，如果按照某一策略归约会无穷进行下去，而按照另一策略却是有穷的。例如，考虑$\textsf{KI}\Omega\equiv (\lambda xy.x)(\lambda x.x)((\lambda x.xx)(\lambda x.xx))$。

- 如果每次都选择最左边的redex，那么$\textsf{KI}\Omega\to_\beta (\lambda y.\textsf{I})\Omega\to_\beta \textsf{I}$，两步就得到了$\beta$-nf；
- 如果总是选择归约$\Omega$，那么$\textsf{KI}\Omega\to_\beta \textsf{KI}\Omega$，归约会无穷进行下去。

所以在寻找$\beta$-nf时选择一个恰当的顺序是重要的，这通常称为归约的strategy(策略)。

可以证明，对于$\lambda$-term $M$，如果存在$\beta$-nf $N$满足$M=_\beta N$，那么只需在每一步都选择对最左侧的$\beta$-redex（即$\lambda$最靠左的那个redex）做归约，就可以由$M$在有限步内归约得到$N$。这称为Normalization Theorem（归一化定理）。因此我们称最左归约策略是normalizing的。

记“收缩最左侧的$\beta$-redex”这一单步为$\to_l$，称为最左归约(leftmost reduction)，$\twoheadrightarrow_l$为它的自反传递闭包。由于每个不是$\beta$-nf的项恰好有一个最左redex，$\to_l$是确定性的：从$M$出发的最左归约序列是唯一的。归一化定理说的就是：若$M=_\beta N$且$N$是$\beta$-nf，则$M\twoheadrightarrow_l N$。

### Normalization Theorem的证明

由Church-Rosser定理的推论，$M=_\beta N$且$N$是$\beta$-nf蕴含$M\twoheadrightarrow_\beta N$。所以要证明的是：任意一条以$\beta$-nf结尾的归约序列，都可以换成一条最左归约序列。证明分两步。

- 第一步是标准化定理(Standardization Theorem，Curry与Feys)：任何归约序列都可以重排成一条“从左到右”进行的“标准”归约序列。
- 第二步说明，以$\beta$-nf结尾的标准归约序列就是最左归约序列。

下面的证明结构取自Kashima (2000)。

**弱头归约(weak head reduction)。** 定义单步关系$\to_w$：
$$
(\lambda x.P)QR_1\cdots R_k\to_w P[x:=Q]R_1\cdots R_k\qquad(k\geq 0)
$$
也即只收缩位于“应用链最左端”的那个redex，不进入$\lambda$内部，也不进入参数内部。记$\twoheadrightarrow_w$为它的自反传递闭包。弱头归约有以下三个简单性质：

- (W1) $\to_w$是$\to_\beta$的特例，因此$\twoheadrightarrow_w\subseteq\twoheadrightarrow_\beta$；并且每一步$\to_w$都是最左归约：在$(\lambda x.P)QR_1\cdots R_k$中，$\lambda x$是整个项中第一个出现的$\lambda$，所以$(\lambda x.P)Q$就是最左redex。因此$\twoheadrightarrow_w\subseteq\twoheadrightarrow_l$。
- (W2) 若$M\twoheadrightarrow_w M'$，则$MN\twoheadrightarrow_w M'N$：在$(\lambda x.P)QR_1\cdots R_k$后面再接一个参数$N$，它仍是同样的形状。
- (W3) 若$M\twoheadrightarrow_w M'$，则$M[x:=N]\twoheadrightarrow_w M'[x:=N]$：由变量约定和引理3（代换引理），
$$
((\lambda y.P)QR_1\cdots R_k)[x:=N]\equiv(\lambda y.P[x:=N])(Q[x:=N])\cdots\to_w P[x:=N][y:=Q[x:=N]]\cdots\equiv P[y:=Q][x:=N]\cdots
$$
其中省略号表示$R_1[x:=N]\cdots R_k[x:=N]$。

注意(W2)对“头归约”（允许进入$\lambda$内部）是不成立的：$\lambda z.M$内部的一步归约，放到$(\lambda z.M)N$中就不再是头部的那一步了，因为$(\lambda z.M)N$本身成了新的redex。这是这里选用弱头归约的原因。

**标准归约(standard reduction)。** 定义二元关系$\twoheadrightarrow_s$：

- (S1) 如果$M\twoheadrightarrow_w x$，那么$M\twoheadrightarrow_s x$；
- (S2) 如果$M\twoheadrightarrow_w\lambda x.P$，且$P\twoheadrightarrow_sP'$，那么$M\twoheadrightarrow_s\lambda x.P'$；
- (S3) 如果$M\twoheadrightarrow_w PQ$，且$P\twoheadrightarrow_sP'$，$Q\twoheadrightarrow_sQ'$，那么$M\twoheadrightarrow_s P'Q'$；

直观上，$M\twoheadrightarrow_sN$表示：先对$M$做弱头归约，直到它的最外层形状（变量、abstraction或应用）与$N$一致，然后再分别对各个部分递归地做标准归约，之后不再回头处理已经越过的部分。由定义可以直接看出：

- $\twoheadrightarrow_s\subseteq\twoheadrightarrow_\beta$（对定义归纳，用(W1)和$\twoheadrightarrow_\beta$的相容性）；
- 反演性质：如果$M\twoheadrightarrow_s\lambda x.R'$，那么存在$R$使得$M\twoheadrightarrow_w\lambda x.R$且$R\twoheadrightarrow_sR'$，因为三条规则中只有(S2)的右边是abstraction。

**引理7.** 对任意$M$，$M\twoheadrightarrow_sM$。（对$M$的结构归纳，每种情况都取0步弱头归约。）

**引理8.** 若$M\twoheadrightarrow_wN$且$N\twoheadrightarrow_sP$，则$M\twoheadrightarrow_sP$。（看$N\twoheadrightarrow_sP$所用的最后一条规则，它以$N\twoheadrightarrow_w\cdots$开头，前面再接上$M\twoheadrightarrow_wN$即可。）

**引理9.** 若$M\twoheadrightarrow_sM'$，$N\twoheadrightarrow_sN'$，则$M[x:=N]\twoheadrightarrow_sM'[x:=N']$。

> [!NOTE]
> 对$M\twoheadrightarrow_sM'$的推导归纳。由变量约定，下面出现的受限变量$y$都不是$x$，且不在$N,N'$中自由出现。
>
> - (S1)：$M\twoheadrightarrow_w z$，$M'\equiv z$。由(W3)，$M[x:=N]\twoheadrightarrow_w z[x:=N]$。若$z\equiv x$，即$M[x:=N]\twoheadrightarrow_wN$，又$N\twoheadrightarrow_sN'$，由引理8得$M[x:=N]\twoheadrightarrow_sN'\equiv x[x:=N']$。若$z\not\equiv x$，即$M[x:=N]\twoheadrightarrow_wz$，由(S1)得$M[x:=N]\twoheadrightarrow_sz$。
> - (S2)：$M\twoheadrightarrow_w\lambda y.P$，$P\twoheadrightarrow_sP'$。由(W3)，$M[x:=N]\twoheadrightarrow_w\lambda y.P[x:=N]$；由归纳假设$P[x:=N]\twoheadrightarrow_sP'[x:=N']$；由(S2)得$M[x:=N]\twoheadrightarrow_s\lambda y.P'[x:=N']\equiv M'[x:=N']$。
> - (S3)：$M\twoheadrightarrow_wPQ$，$P\twoheadrightarrow_sP'$，$Q\twoheadrightarrow_sQ'$。由(W3)，$M[x:=N]\twoheadrightarrow_wP[x:=N]Q[x:=N]$；由归纳假设和(S3)即得。

**引理10.** 若$M\twoheadrightarrow_sN$且$N\to_\beta P$，则$M\twoheadrightarrow_sP$。

> [!NOTE]
> 对$M\twoheadrightarrow_sN$的推导归纳。
>
> - (S1)：$N\equiv x$是变量，不存在$P$使$x\to_\beta P$，无需证明。
> - (S2)：$M\twoheadrightarrow_w\lambda x.N_0$，$N_0\twoheadrightarrow_sN_0'$，$N\equiv\lambda x.N_0'$。由于$\lambda x.N_0'$不是应用，$N\to_\beta P$只能来自$\to_\beta$定义中关于abstraction的相容性规则，即$P\equiv\lambda x.P_0$且$N_0'\to_\beta P_0$。由归纳假设$N_0\twoheadrightarrow_sP_0$，由(S2)得$M\twoheadrightarrow_s\lambda x.P_0\equiv P$。
> - (S3)：$M\twoheadrightarrow_wN_1N_2$，$N_1\twoheadrightarrow_sN_1'$，$N_2\twoheadrightarrow_sN_2'$，$N\equiv N_1'N_2'$。$N\to_\beta P$有三种可能：
>   - 收缩发生在$N_1'$中：$P\equiv P_1N_2'$，$N_1'\to_\beta P_1$。由归纳假设$N_1\twoheadrightarrow_sP_1$，由(S3)得$M\twoheadrightarrow_sP_1N_2'$。
>   - 收缩发生在$N_2'$中：同理。
>   - 收缩的是$N$本身：$N_1'\equiv\lambda x.R'$，$P\equiv R'[x:=N_2']$。由$N_1\twoheadrightarrow_s\lambda x.R'$和反演性质，存在$R$使得$N_1\twoheadrightarrow_w\lambda x.R$且$R\twoheadrightarrow_sR'$。于是由(W2)，
>   $$
>   M\twoheadrightarrow_wN_1N_2\twoheadrightarrow_w(\lambda x.R)N_2\to_w R[x:=N_2]
>   $$
>   由引理9，$R[x:=N_2]\twoheadrightarrow_sR'[x:=N_2']\equiv P$；再由引理8，$M\twoheadrightarrow_sP$。

**标准化定理.** 若$M\twoheadrightarrow_\beta N$，则$M\twoheadrightarrow_sN$。

> [!NOTE]
> 设$M\equiv M_0\to_\beta M_1\to_\beta\cdots\to_\beta M_k\equiv N$。由引理7，$M\twoheadrightarrow_sM_0$；反复使用引理10，依次得到$M\twoheadrightarrow_sM_1,\cdots,M\twoheadrightarrow_sM_k$。

**引理11.** 若$M\twoheadrightarrow_sN$且$N$是$\beta$-nf，则$M\twoheadrightarrow_lN$。

> [!NOTE]
> 对$M\twoheadrightarrow_sN$的推导归纳。
>
> - (S1)：$M\twoheadrightarrow_wx\equiv N$，由(W1)得$M\twoheadrightarrow_lN$。
> - (S2)：$M\twoheadrightarrow_w\lambda x.P$，$P\twoheadrightarrow_sP'$，$N\equiv\lambda x.P'$。$P'$作为$\beta$-nf的子项也是$\beta$-nf，由归纳假设$P\twoheadrightarrow_lP'$。在$\lambda x.P$中，最左redex就是$P$的最左redex，所以$\lambda x.P\twoheadrightarrow_l\lambda x.P'$。结合(W1)得$M\twoheadrightarrow_lN$。
> - (S3)：$M\twoheadrightarrow_wN_1N_2$，$N_1\twoheadrightarrow_sN_1'$，$N_2\twoheadrightarrow_sN_2'$，$N\equiv N_1'N_2'$。$N_1',N_2'$都是$\beta$-nf，并且$N_1'$不是abstraction（否则$N$本身是redex）。由归纳假设$N_1\twoheadrightarrow_lN_1'$，$N_2\twoheadrightarrow_lN_2'$。考察$N_1\twoheadrightarrow_lN_1'$途中的每个项$N_1^{(j)}$：abstraction经过归约仍是abstraction，而终点$N_1'$不是abstraction，所以每个$N_1^{(j)}$都不是abstraction，于是$N_1^{(j)}N_2$本身不是redex，它的最左redex就是$N_1^{(j)}$的最左redex。因此$N_1N_2\twoheadrightarrow_lN_1'N_2$。此后$N_1'$是$\beta$-nf且不是abstraction，$N_1'N_2$的最左redex就是$N_2$的最左redex，因此$N_1'N_2\twoheadrightarrow_lN_1'N_2'$。结合(W1)得$M\twoheadrightarrow_lN$。

**Normalization Theorem的证明.** 设$M=_\beta N$且$N$是$\beta$-nf。由Church-Rosser定理的推论，$M\twoheadrightarrow_\beta N$；由标准化定理，$M\twoheadrightarrow_sN$；由引理11，$M\twoheadrightarrow_lN$。证毕。

> Remark：引理11的(S3)情形说明了最左归约为什么不会“走错路”。只要函数部分$N_1$最终不是abstraction，最左归约就会老老实实先把$N_1$化简完，再去化简参数$N_2$。而在$\textsf{KI}\Omega$的例子中，最左归约之所以能避开$\Omega$，正是因为它总是先收缩最外层的redex，而那个redex会把$\Omega$直接丢掉。

## 应用：$\lambda$-definable的函数都是递归函数

在《$\lambda$-calculus与可计算性》中我们证明了$\mathcal{R}\subseteq\Lambda_F$，即递归函数都是$\lambda$-definable的。下面借助Church-Rosser定理证明反方向$\Lambda_F\subseteq\mathcal{R}$，从而得到$\Lambda_F=\mathcal{R}$。

证明的思路是：设$\varphi$由$F$定义。由于$F\lceil\vec n\rceil=_\beta\lceil\varphi(\vec n)\rceil$且numeral是$\beta$-nf，由上面的推论$F\lceil\vec n\rceil\twoheadrightarrow_\beta\lceil\varphi(\vec n)\rceil$（$\vec n$是$n_1,\cdots,n_p$的简写，$\lceil\vec n\rceil$是$\lceil n_1\rceil\cdots\lceil n_p\rceil$的简写）。所以要计算$\varphi(\vec n)$，只需搜索一条从$F\lceil\vec n\rceil$出发、以某个numeral $\lceil m\rceil$结尾的归约序列，找到后输出$m$。这与《哥德尔不完全性定理》中证明“可用$\Phi$表示的函数都是可计算的”的思路完全相同：那里枚举相继式演算，这里枚举归约序列。区别在于，那篇笔记中的“可计算”是用寄存器机定义的，而这里要证明的是$\varphi\in\mathcal{R}$。所以我们要把“搜索”写成取最小值$\mu$，把“检查一个归约序列是否合法”写成一个原始递归的关系（原始递归函数类$\mathcal{PR}$的定义见《$\lambda$-calculus与可计算性》）。

**原始递归的基本事实。** 称$\mathbb{N}$上的关系$R\subseteq\mathbb{N}^k$是原始递归的，如果它的特征函数（$R$成立时取$0$，否则取$1$）是原始递归的。以下事实都是标准的，证明是常规的归纳，从略：

- $+$、$\cdot$、截断减法、分情况定义的函数是原始递归的；
- 原始递归的关系在$\land,\lor,\neg$、有界量词$\exists z<y$、$\forall z<y$下封闭；
- 有界的取最小值$\mu z<y$，以及“累积递归”（用$f(0),\cdots,f(n)$所有的值来定义$f(n+1)$）都保持原始递归性。

**第一步：$\lambda$-term的哥德尔编码。** 取Cantor配对函数$\pi(a,b)=\frac{(a+b)(a+b+1)}{2}+b$，它是$\mathbb{N}^2\to\mathbb{N}$的双射，$\pi$与它的两个逆$\pi_1,\pi_2$（$\pi(\pi_1(c),\pi_2(c))=c$）都是原始递归的（逆可以用有界的取最小值求出，因为$\pi_1(c),\pi_2(c)\leq c$）。对原始的$\lambda$-term（$\Lambda^-$中的元素）归纳地定义编码$\sharp$：设$v^{(i)}$表示带$i$个撇的变量，
$$
\sharp v^{(i)}=\pi(0,i),\qquad\sharp(MN)=\pi(1,\pi(\sharp M,\sharp N)),\qquad\sharp(\lambda xM)=\pi(2,\pi(\sharp x,\sharp M))
$$
$\sharp$是$\Lambda^-$到$\mathbb{N}$的单射。注意我们编码的是原始的项而不是$\alpha$-等价类，$\alpha$-等价将在归约序列中作为单独的一种步骤显式处理。与《哥德尔不完全性定理》中按字典序编号的哥德尔编码相比，这种编码的好处是解码显然是原始递归的。

由于子项的编码总是小于整个项的编码，对项结构的递归就是对编码的累积递归。于是以下函数和关系都是原始递归的：

- “$a$是某个$\lambda$-term的编码”；
- “变量$x$在编码为$a$的项中出现/自由出现”；
- 函数$\text{sub}(a,x,c)$，当$a=\sharp M,c=\sharp N$且$M[x:=N]$有定义时返回$\sharp(M[x:=N])$（否则返回$0$），以及关系“$M[x:=N]$有定义”。

还有numeral的编码$\text{num}(n)=\sharp\lceil n\rceil$：$\text{num}(0)=\sharp(\lambda v.v)$是常数；$\lceil n+1\rceil\equiv\lambda z.z\textsf{K}_\ast\lceil n\rceil$，由于$\lceil n\rceil$是closed的，可以固定一个变量$z$，于是$\text{num}(n+1)$可以用$\pi$由$\text{num}(n)$算出，是一个原始递归定义。进而对固定的$F$，函数$(n_1,\cdots,n_p)\mapsto\sharp(F\lceil n_1\rceil\cdots\lceil n_p\rceil)$是原始递归的。

**第二步：归约序列的编码。** 在原始的项上，定义“单步”关系$\text{Step}(a,b)$：编码为$b$的项可以由编码为$a$的项经过一步得到，这一步或者是在某个子项上收缩一个$\beta$-redex（要求代换有定义），或者是在某个子项上做一次$\alpha$-改名$\lambda xM\leadsto\lambda u(M[x:=u])$（$u$全新）。遇到变量捕获时，先改名再收缩即可，所以$M\twoheadrightarrow_\beta N$成立当且仅当在原始的项上存在一列有限的单步把$M$的某个代表元变为$N$的某个代表元。$\text{Step}$是原始递归的：它按$\to_\beta$的四条定义规则对$a$的结构做累积递归，例如“收缩发生在最外层”就是检查是否$\exists x,m,c\leq a$使得$a=\pi(1,\pi(\pi(2,\pi(x,m)),c))$，代换有定义且$b=\text{sub}(m,x,c)$，而“收缩发生在左子项”就是检查$a,b$都是应用的编码、右子项相同且左子项满足$\text{Step}$。所有搜索都有界，因为各组成部分的编码都小于整体的编码。

用任意一种原始递归的有限序列编码（例如反复使用$\pi$，或者《哥德尔不完全性定理》中的$\beta$-函数）把一列项的编码$t_0,\cdots,t_k$编码为一个自然数$d$，其长度和第$i$项都可以用原始递归函数取出。定义关系$\text{Red}(d,a,b)$：“$d$编码一列项$t_0,\cdots,t_k$，满足$t_0=a$，$t_k=b$，并且对每个$i<k$都有$\text{Step}(t_i,t_{i+1})$”。它由有界量词$\forall i<k$组合而成，因此是原始递归的。这其实就是《哥德尔不完全性定理》中“检查一个相继式演算是否合法可以在有限步内完成”的算术化版本，细节繁琐但没有新的想法，不再展开。

**第三步：用一次取最小值得到$\varphi$。** 设$\varphi$由$F$定义。定义$(p+1)$元关系
$$
T(n_1,\cdots,n_p,w):\iff\text{Red}\big(\pi_2(w),\ \sharp(F\lceil n_1\rceil\cdots\lceil n_p\rceil),\ \text{num}(\pi_1(w))\big)
$$
它说的是“$w=\pi(m,d)$，其中$d$是一条从$F\lceil\vec n\rceil$到$\lceil m\rceil$的归约序列”。由前两步，$T$是原始递归的。对每个$\vec n$都存在$w$使$T(\vec n,w)$成立：取$m=\varphi(\vec n)$，前面已经说明$F\lceil\vec n\rceil\twoheadrightarrow_\beta\lceil m\rceil$，取$d$为这条归约序列的编码即可。因此取最小值的存在性条件满足，$\psi(\vec n)=\mu w[T(\vec n,w)]$是递归函数。

剩下要说明的是：搜索到的$m=\pi_1(\psi(\vec n))$一定等于$\varphi(\vec n)$。由$F\lceil\vec n\rceil\twoheadrightarrow_\beta\lceil m\rceil$与$F\lceil\vec n\rceil=_\beta\lceil\varphi(\vec n)\rceil$得$\lceil m\rceil=_\beta\lceil\varphi(\vec n)\rceil$。前面已经说明不同的numeral不会互相$\beta$-conversion，所以$m=\varphi(\vec n)$。于是
$$
\varphi(\vec n)=\pi_1\big(\mu w[T(\vec n,w)]\big)
$$
是递归函数（$\pi_1$与一个取最小值的复合）。这就证明了$\Lambda_F\subseteq\mathcal{R}$。

> Remark1：Church-Rosser定理在这个证明里用到了两次：一次保证$F\lceil\vec n\rceil$确实能归约到$\lceil\varphi(\vec n)\rceil$（搜索一定会成功），一次保证搜索到的numeral唯一（搜索结果正确）。后者尤其不可缺少：如果$=_\beta$把所有$\lambda$-term都等同起来，那么任何函数都会“$\lambda$-definable”，$\Lambda_F\subseteq\mathcal{R}$就不可能成立。
>
> Remark2：这个证明给出的比所需的更多：每个$\lambda$-definable的函数都可以写成$U(\mu w[T(\vec n,w)])$的形式，其中$U,T$是原始递归的，只用到一次取最小值。结合$\mathcal{R}\subseteq\Lambda_F$，每个递归函数都具有这种形式，这就是Kleene范式定理(Kleene Normal Form Theorem)。
>
> Remark3：如果承认“寄存器机可计算的函数都是递归函数”，证明可以更短：一个寄存器机程序依次枚举所有归约序列，检查它是否从$F\lceil\vec n\rceil$出发、以某个$\lceil m\rceil$结尾，找到后输出$m$，于是$\varphi$是寄存器机可计算的，从而是递归的。上面的证明相当于把这个程序直接写成了递归函数。由归一化定理，甚至不需要搜索：只需从$F\lceil\vec n\rceil$出发反复做最左归约，直到得到$\beta$-nf。

这样我们最终得到了$\Lambda_F=\mathcal{R}$，也即$\forall \varphi$，$\varphi$是$\lambda$-definable的当且仅当$\varphi\in \mathcal{R}$。这一结果最早由Kleene于1936年证明。

## 参考文献

[1] H. Barendregt, E. Barendsen: *Introduction to Lambda Calculus*

[2] S. C. Kleene: *λ-definability and recursiveness*, Duke Mathematical Journal, 1936

[3] Open Logic Project: [Lambda definable functions are recursive](https://builds.openlogicproject.org/locale/pt/content/lambda-calculus/lambda-definability/lambda-definable-recursive.pdf)

[4] A. Church, J. B. Rosser: *Some properties of conversion*, Transactions of the AMS, 1936

[5] M. Takahashi: *Parallel reductions in λ-calculus*, Information and Computation, 1995

[6] R. Kashima: [*A proof of the standardization theorem in λ-calculus*](https://www.is.c.titech.ac.jp/~kashima/pub/C-145.pdf), Research Reports on Mathematical and Computing Sciences C-145, Tokyo Institute of Technology, 2000

[7] H. B. Curry, R. Feys: *Combinatory Logic, Vol. I*, 1958
